// import React from "react";

// function Home() {
//     return (
//       <div className="flex flex-col items-center justify-center bg-gray-100 h-[calc(100vh-64px)]">
//         <h1 className="text-4xl font-bold text-blue-600">Mumble 🎙️</h1>
//         <p className="mt-2 text-gray-700">Video + Chat. Powered by WebRTC</p>
//       </div>
//     );
//   }
// export default Home;
  
import React from "react";
import { useNavigate } from "react-router-dom";
import { MessageSquare, Video } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-dark-bg text-white">
      <div className="text-center">
        <h1 className="text-6xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-600">
          Mumble
        </h1>
        <p className="text-gray-300 mb-8 text-lg">
          Seamless video and audio chat, powered by WebRTC.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 mt-8">
        <div className="card text-center p-8 bg-gray-800 rounded-lg shadow-lg">
          <Video className="w-16 h-16 mx-auto mb-4 text-indigo-500" />
          <h2 className="text-2xl font-bold mb-4">Video Chat</h2>
          <p className="text-gray-400 mb-6">
            High-quality video calls with anyone, anywhere.
          </p>
          <button
            className="btn"
            onClick={() => navigate("/create")}
            aria-label="Create a new room"
          >
            Create a Room
          </button>
        </div>

        <div className="card text-center p-8 bg-gray-800 rounded-lg shadow-lg">
          <MessageSquare className="w-16 h-16 mx-auto mb-4 text-purple-500" />
          <h2 className="text-2xl font-bold mb-4">Instant Messaging</h2>
          <p className="text-gray-400 mb-6">
            Chat with participants in real-time during your call.
          </p>
          <button
            className="btn"
            onClick={() => navigate("/join")}
            aria-label="Join an existing room"
          >
            Join a Room
          </button>
        </div>
      </div>
    </div>
  );
}
