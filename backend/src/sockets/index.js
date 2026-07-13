import { Server } from "socket.io";

let io = null;

export function initSockets(httpServer, corsOrigin) {
  io = new Server(httpServer, { cors: { origin: corsOrigin, credentials: true } });

  io.on("connection", (socket) => {
    console.log(`[ws] client connected ${socket.id}`);
    socket.on("disconnect", () => console.log(`[ws] client disconnected ${socket.id}`));
  });

  return io;
}

export function getIO() {
  return io;
}
