const API_BASE = "http://localhost:5000";

export const createRoom = async () => {
  const res = await fetch(`${API_BASE}/create-room`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  return res.json();
};

export const joinRoom = async (roomId) => {
  const res = await fetch(`${API_BASE}/join-room`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomId }),
  });
  return res.json();
};
