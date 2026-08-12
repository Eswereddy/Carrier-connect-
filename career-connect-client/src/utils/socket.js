import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

// Opens (or reuses) a single socket connection authenticated with the
// current JWT, so the server can push real-time events to this user only.
export const getSocket = () => {
  const token = localStorage.getItem('token');
  if (!socket) {
    socket = io(SOCKET_URL, {
      auth: { token },
      autoConnect: false,
    });
  }
  socket.auth = { token };
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
