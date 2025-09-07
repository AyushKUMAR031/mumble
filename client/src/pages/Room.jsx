import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import WebRTCManager from "../utils/webRTCManager";
import MicVisualizer from "../components/micVisualizer";

function Room() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const username = localStorage.getItem("username") || "Anonymous";

    const [messages, setMessages] = useState([]);
    const [localStream, setLocalStream] = useState(null);
    const [micMuted, setMicMuted] = useState(false);
    const [camOn, setCamOn] = useState(true);
    const [remoteStreams, setRemoteStreams] = useState(new Map()); // Map<socketId, MediaStream>
    const [newMessage, setNewMessage] = useState("");
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isSharingScreen, setIsSharingScreen] = useState(false);
    const [participants, setParticipants] = useState([]);

    const chatContainerRef = useRef(null);
    const chatInputRef = useRef(null);
    const localVideoRef = useRef(null);
    const webRTCManagerRef = useRef(null);
    const socket = useRef(io("http://localhost:5000")).current;

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    useEffect(() => {
        if (isChatOpen && chatInputRef.current) {
            chatInputRef.current.focus();
        }
    }, [isChatOpen]);

    useEffect(() => {
        const init = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                setLocalStream(stream);
                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                stream.getAudioTracks().forEach(track => track.enabled = !micMuted);
                stream.getVideoTracks().forEach(track => track.enabled = camOn);

                socket.emit("join-room", roomId, username);

                socket.on("user-joined", (socketId) => {
                    if (webRTCManagerRef.current) {
                        webRTCManagerRef.current.createPeerConnection(socketId, true);
                    }
                });

                const webRTCManager = new WebRTCManager(socket, stream);
                webRTCManagerRef.current = webRTCManager;

                webRTCManager.onTrack = (socketId, remoteStream) => {
                    setRemoteStreams(prev => new Map(prev).set(socketId, remoteStream));
                };

                webRTCManager.onPeerDisconnected = (socketId) => {
                    setRemoteStreams(prev => {
                        const newStreams = new Map(prev);
                        newStreams.delete(socketId);
                        return newStreams;
                    });
                };

            } catch (error) {
                console.error("Error initializing room:", error);
                // Handle error (e.g., show a message to the user)
            }
        };

        init();

        socket.on("chat-history", (history) => setMessages(history));
        socket.on("receive-message", (msg) => setMessages(prev => [...prev, msg]));
        socket.on("update-participants", (participants) => setParticipants(participants));

        return () => {
                if (webRTCManagerRef.current) {
                    webRTCManagerRef.current.close();
                }
                if (localStream) {
                    localStream.getTracks().forEach(track => track.stop());
                }
                socket.off("chat-history");
                socket.off("receive-message");
                socket.off("user-joined");
                socket.off("update-participants");
                socket.disconnect();
            };
        }, [roomId, username]);

    const handleSendMessage = () => {
        if (newMessage.trim()) {
            socket.emit("send-message", { roomId, username, message: newMessage.trim() });
            setNewMessage("");
        }
    };

    const handleLeaveRoom = () => {
        navigate("/join");
    };

    const handleToggleMic = () => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
            setMicMuted(prev => !prev);
        }
    };

    const handleToggleCam = () => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
            setCamOn(prev => !prev);
        }
    };

    const handleScreenShare = async () => {
        if (!isSharingScreen) {
            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
                const screenTrack = screenStream.getVideoTracks()[0];
                webRTCManagerRef.current.replaceTrack(screenTrack);
                setIsSharingScreen(true);
                screenTrack.onended = () => {
                    const cameraTrack = localStream.getVideoTracks()[0];
                    webRTCManagerRef.current.replaceTrack(cameraTrack);
                    setIsSharingScreen(false);
                };
            } catch (error) {
                console.error("Error sharing screen:", error);
            }
        } else {
            const cameraTrack = localStream.getVideoTracks()[0];
            webRTCManagerRef.current.replaceTrack(cameraTrack);
            setIsSharingScreen(false);
        }
    };

    const remoteVideos = Array.from(remoteStreams.entries()).map(([socketId, stream]) => (
        <video
            key={socketId}
            ref={video => { if (video) video.srcObject = stream; }}
            autoPlay
            playsInline
            className="w-64 h-44 rounded-xl border border-white/10 bg-black shadow-lg"
        />
    ));

    return (
        <div className="flex flex-col items-center justify-center gap-4 h-full bg-dark-100 p-4">
            <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500">
                Room: {roomId}
            </h2>

            <div className={`flex flex-wrap md:flex-nowrap items-center justify-center gap-6 transition-all duration-300 ${isChatOpen ? "mr-80" : ""}`}>
                <div className="relative w-64 h-44 bg-dark-gray border border-white/10 rounded-xl shadow-lg overflow-hidden">
                    <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`w-full h-full object-cover rounded-lg transition-opacity duration-300 ${camOn ? "opacity-100" : "opacity-0"}`}
                    />
                    {!camOn && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-700/50">
                            <div className="w-20 h-20 rounded-full bg-black border-4 border-blue-500 flex items-center justify-center select-none shadow-md">
                                <span className="text-white text-4xl font-bold">{username ? username[0].toUpperCase() : "U"}</span>
                            </div>
                        </div>
                    )}
                    <MicVisualizer stream={localStream} muted={micMuted} />
                </div>
                {remoteVideos}
            </div>

            <div className={`fixed top-20 right-0 h-[calc(100vh-5rem)] w-80 bg-dark-gray shadow-2xl border-l border-white/10 transform transition-transform duration-300 z-50 ${isChatOpen ? "translate-x-0" : "translate-x-full"} flex flex-col`}>
                <div className="p-4 border-b border-white/10">
                    <h3 className="text-white text-lg font-semibold">Participants ({participants.length})</h3>
                    <ul className="mt-2 space-y-2">
                        {participants.map((p, i) => <li key={i} className="text-white">{p}</li>)}
                    </ul>
                </div>
                <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 flex flex-col space-y-2">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`max-w-xs px-3 py-2 rounded-lg text-sm ${msg.username === username ? "bg-blue-600 text-white self-end" : "bg-gray-800 text-gray-200 self-start"}`}>
                            <div>
                                <span className="font-semibold">{msg.username}:</span> {msg.message}
                            </div>
                            <div className="text-xs text-gray-400 mt-1">
                                {new Date(msg.timestamp).toLocaleTimeString()}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-4 border-t border-white/10 flex gap-2">
                    <input
                        ref={chatInputRef}
                        type="text"
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleSendMessage()}
                        className="w-full px-3 py-2 rounded-md bg-dark-gray border border-blue-500 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                        placeholder="Type your message..."
                    />
                    <button onClick={handleSendMessage} className="btn text-sm">Send</button>
                </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-4">
                <button onClick={handleToggleMic} className="btn">{micMuted ? "Unmute" : "Mute"}</button>
                <button onClick={handleToggleCam} className="btn">{camOn ? "Turn Off 📷" : "Turn On 📷"}</button>
                <button onClick={handleScreenShare} className="btn">{isSharingScreen ? "Stop Sharing" : "Share Screen"}</button>
                <button onClick={() => setIsChatOpen(prev => !prev)} className="btn bg-green-600 hover:bg-green-700">{isChatOpen ? "Close Chat" : "Open Chat"}</button>
                <button onClick={handleLeaveRoom} className="btn bg-red-600 hover:bg-red-700">Leave</button>
            </div>
        </div>
    )

}
export default Room;
