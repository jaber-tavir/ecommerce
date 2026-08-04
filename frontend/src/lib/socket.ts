// src/lib/socket.ts
import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket() {
  if (typeof window === "undefined") return null; // avoid SSR errors

  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_ASSET_URL || "http://localhost:5000", {
      transports: ["websocket"],
      autoConnect: true,
    });

    socket.on("connect", () => console.log("✅ Socket connected:", socket.id));
    socket.on("connect_error", (err) =>
      console.error("❌ Socket connect_error:", err.message)
    );
  }

  return socket;
}
