const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

let io;
// Maps a userId -> Set of connected socket ids, so we can push events to
// every tab/device a given user has open right now.
const userSockets = new Map();

const initSocket = (server, corsOrigin) => {
  io = new Server(server, {
    cors: { origin: corsOrigin, credentials: true },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(); // allow anonymous connections (e.g. public live-jobs ticker)
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(); // invalid token -> treat as anonymous rather than hard-failing the socket
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      if (!userSockets.has(socket.userId)) userSockets.set(socket.userId, new Set());
      userSockets.get(socket.userId).add(socket.id);
    }

    socket.on('disconnect', () => {
      if (socket.userId && userSockets.has(socket.userId)) {
        userSockets.get(socket.userId).delete(socket.id);
        if (userSockets.get(socket.userId).size === 0) userSockets.delete(socket.userId);
      }
    });
  });

  return io;
};

// Emit an event to every socket belonging to a specific user.
const emitToUser = (userId, event, payload) => {
  if (!io) return;
  const ids = userSockets.get(String(userId));
  if (!ids) return;
  ids.forEach((socketId) => io.to(socketId).emit(event, payload));
};

// Broadcast to everyone (used for the live external-jobs ticker).
const emitToAll = (event, payload) => {
  if (!io) return;
  io.emit(event, payload);
};

module.exports = { initSocket, emitToUser, emitToAll };
