const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json()); // Needed for POST body parsing

const server = http.createServer(app);

const roomParticipants = new Map(); // roomId => Map<socketId, username>
const activeRooms = new Map(); // roomId => participantCount
const roomMessages = new Map(); // roomId => Array<message>

// Create Room API 
app.post("/create-room", (req, res) => {
  const roomId = uuidv4();

  if (!activeRooms.has(roomId)) {
    activeRooms.set(roomId, 0);
    roomMessages.set(roomId, []);
    roomParticipants.set(roomId, new Map());
    return res.status(200).json({ roomId });
  }

  // In rare case ID collision (very unlikely)
  return res.status(500).json({ error: "Failed to generate unique room." });
});

// --- Join Room API ---
app.post("/join-room", (req, res) => {
  const { roomId } = req.body;

  if (activeRooms.has(roomId)) {
    const count = activeRooms.get(roomId);
    activeRooms.set(roomId, count + 1);
    return res.status(200).json({ success: true });
  }

  return res.status(404).json({ error: "Room not found." });
});

// --- Leave Room API (optional cleanup endpoint) ---
app.post("/leave-room", (req, res) => {
  const { roomId } = req.body;

  if (activeRooms.has(roomId)) {
    let count = activeRooms.get(roomId) - 1;
    if (count <= 0) {
      activeRooms.delete(roomId);
      roomMessages.delete(roomId);
      roomParticipants.delete(roomId);
    } else {
      activeRooms.set(roomId, count);
    }
    return res.json({ success: true });
  }

  return res.status(404).json({ error: "Room not found." });
});

//Socket.IO Signaling
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // The frontend port
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
    socket.on("join-room", (roomId, username) => {
      socket.join(roomId);
      
      if (!roomParticipants.has(roomId)) {
        roomParticipants.set(roomId, new Map());
      }
      roomParticipants.get(roomId).set(socket.id, username);

      io.to(roomId).emit("update-participants", Array.from(roomParticipants.get(roomId).values()));

      socket.to(roomId).emit("user-joined", socket.id);

      // Initialize room messages array if not exists
      if (!roomMessages.has(roomId)) {
        roomMessages.set(roomId, []);
      }

      // Send existing messages to new user
      const existingMessages = roomMessages.get(roomId) || [];
      socket.emit("chat-history", existingMessages);
    });
    
    socket.on("send-message", ({ roomId, username, message }) => {
      const msgObj = { username, message, timestamp: Date.now() };
      if (!roomMessages.has(roomId)) {
        roomMessages.set(roomId, []);
      }
      roomMessages.get(roomId).push(msgObj);

      // Broadcast message to all in room
      io.to(roomId).emit("receive-message", msgObj);
    });

    socket.on("leave-room", (roomId) => {
      socket.leave(roomId);
      if (roomParticipants.has(roomId)) {
        roomParticipants.get(roomId).delete(socket.id);
        io.to(roomId).emit("update-participants", Array.from(roomParticipants.get(roomId).values()));
      }

      // Check if room is empty (no sockets)
      const clients = io.sockets.adapter.rooms.get(roomId);
      if (!clients || clients.size === 0) {
        roomMessages.delete(roomId); // clear messages when room empty
        roomParticipants.delete(roomId);
      }
    });


    socket.on("disconnecting", () => {
      const rooms = socket.rooms;
      rooms.forEach(roomId => {
        if (roomId !== socket.id) {
          if (roomParticipants.has(roomId)) {
            roomParticipants.get(roomId).delete(socket.id);
            io.to(roomId).emit("update-participants", Array.from(roomParticipants.get(roomId).values()));
          }
          socket.to(roomId).emit("user-disconnected", socket.id);
          socket.leave(roomId);
          const clients = io.sockets.adapter.rooms.get(roomId);
          if (!clients || clients.size === 0) {
            roomMessages.delete(roomId);
            roomParticipants.delete(roomId);
          }
        }
      });
    });
    
    socket.on("offer", ({ sdp, roomId }) => {
      socket.to(roomId).emit("offer", { sdp, fromSocketId: socket.id });
    });
  
    socket.on("answer", ({ sdp, toSocketId }) => {
      socket.to(toSocketId).emit("answer", { sdp, fromSocketId: socket.id });
    });
  
    socket.on("ice-candidate", ({ candidate, roomId }) => {
      socket.to(roomId).emit("ice-candidate", { candidate, fromSocketId: socket.id });
    });
});
  

server.listen(5000, () => {
  console.log("✅ Signaling server listening on port 5000");
});
