import React, { useEffect, useState } from "react";
import MicStatus from "./micStatus";

const MicVisualizer = ({ stream, muted }) => {
  const [volume, setVolume] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!stream) {
      setError(null);
      setVolume(0);
      return;
    }

    const audioTrack = stream.getAudioTracks()[0];
    if (!audioTrack) {
      setError("No input device");
      return;
    }

    setError(null);

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 512;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    source.connect(analyser);

    function detectVolume() {
      analyser.getByteFrequencyData(dataArray);
      const volumeLevel = dataArray.reduce((a, b) => a + b) / dataArray.length;
      setVolume(volumeLevel);
      requestAnimationFrame(detectVolume);
    }

    detectVolume();

    return () => {
      source.disconnect();
      audioContext.close();
    };
  }, [stream]);

  return <MicStatus volume={volume} muted={muted} error={error} />;
};

export default MicVisualizer;
