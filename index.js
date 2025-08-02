const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

// Stores sockets keyed by the clientId used during registration
const clients = {};

io.on('connection', (socket) => {
  // Register the socket with a clientId. Mobile clients use their phone number
  socket.on('register', (clientId) => {
    socket.clientId = clientId;
    clients[clientId] = socket;
  });

  // Web clients send an offer indicating the mobile targetId
  socket.on('offer', (data) => {
    const { targetId, sdp } = data;
    const targetSocket = clients[targetId];
    if (targetSocket) {
      targetSocket.emit('offer', { from: socket.clientId, sdp });
    }
  });

  socket.on('answer', (data) => {
    const { targetId, sdp } = data;
    const targetSocket = clients[targetId];
    if (targetSocket) {
      targetSocket.emit('answer', { from: socket.clientId, sdp });
    }
  });

  socket.on('ice-candidate', (data) => {
    const { targetId, candidate } = data;
    const targetSocket = clients[targetId];
    if (targetSocket) {
      targetSocket.emit('ice-candidate', { from: socket.clientId, candidate });
    }
  });

  socket.on('disconnect', () => {
    if (socket.clientId && clients[socket.clientId]) {
      delete clients[socket.clientId];
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Signaling server listening on port ${PORT}`);
});
