"use client";

import { useState, useEffect } from "react";
import { socket } from "@/lib/socket";

export default function ChatBox() {
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    socket.on("chat", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => socket.off("chat");
  }, []);

  const send = () => {
    socket.emit("chat", msg);
    setMsg("");
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <div className="h-40 overflow-y-auto">
        {messages.map((m, i) => (
          <p key={i}>{m}</p>
        ))}
      </div>

      <input
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
        className="border w-full mt-2 p-2"
      />

      <button onClick={send} className="mt-2 bg-blue-500 text-white p-2 rounded">
        Envoyer
      </button>
    </div>
  );
}