import React from "react";
import { Mic, MicOff } from "lucide-react";

const MicStatus = ({ volume, muted, error }) => {
  if (error) {
    return (
      <div className="absolute bottom-3 right-3 bg-black/60 text-white px-2 py-1 text-sm rounded-md shadow-lg">
        🎤 No input device
      </div>
    );
  }

  //console.log("MicStatus rendered with volume:", volume, "muted:", muted);
  const isLive = !muted && volume > 30;

  const Icon = muted ? MicOff : Mic;
  const iconClasses = `
    w-3 h-3 
    ${muted ? "text-red-600" : isLive ? "text-green-500 animate-pulseGlow" : "text-yellow-500"} 
    transition-all duration-200
  `;

  const label = muted
    ? "Muted"
    : volume > 20
    ? "Mic is Live"
    : "Listening...";

  return (
    <div className="absolute bottom-3 right-3 flex items-center gap-2 px-2 py-1 bg-black/70 text-white rounded-md shadow-lg z-20">
      <Icon className={iconClasses} />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};

export default MicStatus;
