'use strict';

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const Game = require('./libs/Game.js');

function createGameServer() {
  const app = express();
  app.use(express.static(__dirname + '/../client'));

  const server = http.createServer(app);
  const io = new Server(server);
  const game = new Game();
  const gameLoop = game.start(io);
  server.once('close', () => clearInterval(gameLoop));

  return { server, io };
}

if (require.main === module) {
  const { server } = createGameServer();
  server.listen(process.env.PORT || 5000, () => {
    console.log('Starting server on port %d', server.address().port);
  });
}

module.exports = createGameServer;
