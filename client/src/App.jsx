import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Join from "./pages/Join";
import Room from "./pages/Room";
import Create from "./pages/Create";
import Navbar from "./components/navBar";

function App() {
  return (
    <div className="app-container min-h-screen">
      <Navbar /> {/* Global Navbar on top */}
      <main className="flex-1 h-full pt-20">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/join" element={<Join />} />
          <Route path="/room/:roomId" element={<Room />} />
          <Route path="/create" element={<Create />} />
        </Routes>
      </main>
    </div>
  );
}
export default App;
