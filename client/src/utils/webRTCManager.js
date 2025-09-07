class WebRTCManager {
  constructor(socket, localStream, roomId, onTrack, onUserLeave) {
    this.socket = socket;
    this.localStream = localStream;
    this.roomId = roomId;
    this.peerConnections = new Map();
    this.onTrack = onTrack;
    this.onUserLeave = onUserLeave;
    this.iceServers = [
      { urls: "stun:stun.l.google.com:19302" },
      // TODO: Add your own TURN server here
      // { 
      //   urls: "turn:your-turn-server.com",
      //   username: "your-username",
      //   credential: "your-password"
      // }
    ];

    this.socket.on("offer", this.handleOffer.bind(this));
    this.socket.on("answer", this.handleAnswer.bind(this));
    this.socket.on("ice-candidate", this.handleIceCandidate.bind(this));
    this.socket.on("user-joined", this.createPeerConnection.bind(this));
    this.socket.on("user-disconnected", this.handleUserDisconnected.bind(this));
  }

  createPeerConnection(socketId, isInitiator = false) {
    const pc = new RTCPeerConnection({ iceServers: this.iceServers });
    this.peerConnections.set(socketId, pc);

    this.localStream.getTracks().forEach(track => {
      pc.addTrack(track, this.localStream);
    });

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket.emit("ice-candidate", {
          candidate: event.candidate,
          roomId: this.roomId,
          toSocketId: socketId, // Send to specific peer
        });
      }
    };

    pc.ontrack = (event) => {
      if (this.onTrack) {
        this.onTrack(socketId, event.streams[0]);
      }
    };

    if (isInitiator) {
        pc.createOffer()
        .then(sdp => pc.setLocalDescription(sdp))
        .then(() => {
            this.socket.emit("offer", {
            sdp: pc.localDescription,
            roomId: this.roomId,
            toSocketId: socketId,
            });
        })
        .catch(err => console.error("Offer creation failed:", err));
    }
    
    return pc;
  }

  async handleOffer({ sdp, fromSocketId }) {
    const pc = this.createPeerConnection(fromSocketId, false);
    await pc.setRemoteDescription(new RTCSessionDescription(sdp));

    const answerSdp = await pc.createAnswer();
    await pc.setLocalDescription(answerSdp);

    this.socket.emit("answer", {
      sdp: pc.localDescription,
      toSocketId: fromSocketId,
    });
  }

  async handleAnswer({ sdp, fromSocketId }) {
    const pc = this.peerConnections.get(fromSocketId);
    if (pc) {
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    }
  }

  async handleIceCandidate({ candidate, fromSocketId }) {
    const pc = this.peerConnections.get(fromSocketId);
    if (pc && candidate) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    }
  }

  handleUserDisconnected(socketId) {
    const pc = this.peerConnections.get(socketId);
    if (pc) {
      pc.close();
      this.peerConnections.delete(socketId);
    }
    if (this.onUserLeave) {
      this.onUserLeave(socketId);
    }
  }

  // Call this when a new user joins to create offers for them
  initiateConnections(peerSocketIds) {
    peerSocketIds.forEach(socketId => {
        this.createPeerConnection(socketId, true);
    });
  }

  replaceTrack(newTrack) {
    this.peerConnections.forEach(pc => {
      const sender = pc.getSenders().find(s => s.track.kind === 'video');
      if (sender) {
        sender.replaceTrack(newTrack);
      }
    });
  }

  close() {
    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();

    this.socket.off("offer", this.handleOffer);
    this.socket.off("answer", this.handleAnswer);
    this.socket.off("ice-candidate", this.handleIceCandidate);
    this.socket.off("user-joined", this.createPeerConnection);
    this.socket.off("user-disconnected", this.handleUserDisconnected);
  }
}

export default WebRTCManager;