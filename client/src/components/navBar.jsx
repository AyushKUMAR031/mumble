import React from "react";
import { Link, useLocation } from "react-router-dom";

function Navbar() {
  const location = useLocation();

  return (
    <nav className="absolute top-0 left-0 right-0 z-[100] bg-white/10 backdrop-blur-md shadow-md shadow-white/10 border-b border-white/10 p-3 flex justify-between items-center">
      <Link
        to="/"
        className="text-xl font-extrabold text-white tracking-wide hover:text-blue-300 transition duration-300"
      >
        Mumble 🎙️
      </Link>

      <div className="space-x-4">
      {/* Show Join link only on home page */}
        {location.pathname === "/" && (
          <Link to="/join" className="text-white-700 hover:text-blue-300 ">Join</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
