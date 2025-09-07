import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MicVisualizer from "../components/micVisualizer";
import { createRoom } from "../utils/api";

function Create() {
  const [username, setUsername] = useState("");
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [error, setError] = useState("");

  const videoRef = useRef(null);
  const navigate = useNavigate();

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError("Please enter a username.");
      return;
    }
    const res = await createRoom();
    if (res.roomId) {
      const stream = videoRef.current?.srcObject;
      if (stream) stream.getTracks().forEach(track => track.stop());
      navigate(`/room/${res.roomId}`, { state: { username, isMicOn, isCamOn } });
    } else {
      setError("Error creating room. Please try again.");
    }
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

        {/* Create Form Section */}
        <form
          onSubmit={handleCreate}
          className="bg-white/5 p-8 rounded-xl shadow-xl backdrop-blur-lg border border-white/10 w-full max-w-md"
        >
          <h2 className="text-2xl font-bold text-center text-white mb-6 tracking-wide">
            Create a New Room
          </h2>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <label className="block mb-2 text-sm font-medium text-white">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full mb-6"
            placeholder="Enter your name"
            required
          />

          <button type="submit" className="btn w-full text-center text-base font-semibold">
            Generate Room & Start
          </button>
        </form>
      </div>
    </div>
  );
}

export default Create;
