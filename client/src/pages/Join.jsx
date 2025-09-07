import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MicVisualizer from "../components/micVisualizer"; 

function Join() {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const navigate = useNavigate();

  const handleJoin = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter a username.");
      return;
    }
    if (!roomId.trim()) {
      setError("Please enter a room ID.");
      return;
    }
    const stream = videoRef.current?.srcObject;
    if (stream) stream.getTracks().forEach(track => track.stop());
    navigate(`/room/${roomId}`, { state: { username, isMicOn, isCamOn } });
  };

  useEffect(() => {
    const initPreview = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: isCamOn,
          audio: isMicOn,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Failed to access media devices", err);
        setError("Could not access camera or microphone.");
      }
    };

    initPreview();

    return () => {
      const stream = videoRef.current?.srcObject;
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, [isMicOn, isCamOn]);

  return (
    <div className="min-h-[calc(100vh-64px)] bg-dark-bg text-white flex items-center justify-center px-4 py-8">
      <div className="flex flex-col md:flex-row items-center justify-center gap-10 max-w-6xl w-full">

        {/* Camera Preview Section */}
        <div className="bg-dark-gray p-6 rounded-xl shadow-lg flex flex-col items-center border border-white/10 w-full max-w-sm">
          <div className="relative w-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-48 rounded-lg bg-black border border-blue-500 shadow"
            />
            <MicVisualizer stream={videoRef.current?.srcObject} muted={!isMicOn} />
          </div>
          
          <p className="text-sm text-gray-400 mt-2">Camera Preview</p>

          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={() => setIsMicOn(prev => !prev)}
              className={`btn text-sm ${
                isMicOn ? "bg-green-600" : "bg-gray-600"
              }`}
            >
              {isMicOn ? "Mic On 🎤" : "Mic Off 🔇"}
            </button>

            <button
              onClick={() => setIsCamOn(prev => !prev)}
              className={`btn text-sm ${
                isCamOn ? "bg-green-600" : "bg-gray-600"
              }`}
            >
              {isCamOn ? "Cam On 📷" : "Cam Off 🚫"}
            </button>
          </div>
        </div>

        {/* Join Form Section */}
        <form
          onSubmit={handleJoin}
          className="bg-white/5 p-8 rounded-xl shadow-xl backdrop-blur-lg border border-white/10 w-full max-w-md"
        >
          <h2 className="text-2xl font-bold text-center text-white mb-6 tracking-wide">
            Join a Room
          </h2>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <label className="block mb-2 text-sm font-medium text-white">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full mb-4"
            placeholder="Enter your name"
            required
          />

          <label className="block mb-2 text-sm font-medium text-white">Room ID</label>
          <input
            type="text"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="w-full mb-6"
            placeholder="Enter room code"
            required
          />

          <button type="submit" className="btn w-full text-center text-base font-semibold mb-4">
            Join Room
          </button>
          <button type="button" onClick={() => navigate("/create")} className="btn w-full text-center text-base font-semibold bg-green-600 hover:bg-green-700">
            Create a New Room
          </button>
        </form>
      </div>
    </div>
  );

}

export default Join;
