'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer, WebSocket } = require('ws');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;
const rooms = new Map();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8'
};

function send(socket, payload) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
}


// Room numbers are 4 digits (1000-9999) so they can be typed with the in-game number lettering.
function makeCode() {
  let code;
  do {
    code = String(1000 + crypto.randomInt(9000));
  } while (rooms.has(code));
  return code;
}

// Every player in a room has a lobby "Ready" flag. Once a match has started everyone counts as ready.
function roomPlayers(room) {
  return [...room.clients.keys()]
    .map(slot => ({ slot, ready: room.started || room.ready.get(slot) === true }))
    .sort((a, b) => a.slot - b.slot);
}

// The match starts as soon as every connected player is ready.
function maybeStart(room) {
  if (room.started || room.clients.size === 0) return;
  const players = roomPlayers(room);
  if (!players.every(player => player.ready)) return;
  room.started = true;
  tellRoom(room, { type: 'roomRoster', players: roomPlayers(room) });
  tellRoom(room, { type: 'start', players: roomPlayers(room) });
  updateRoomLists();
}

function publicRooms() {
  return [...rooms.values()]
    .filter(room => room.isPublic && room.clients.size > 0 && room.clients.size < 4)
    .map(room => ({
      code: room.code,
      players: room.clients.size,
      maxPlayers: 4,
      started: room.started
    }));
}

function updateRoomLists() {
  const payload = { type: 'roomList', rooms: publicRooms() };
  for (const socket of wss.clients) send(socket, payload);
}

function tellRoom(room, payload, except = null) {
  for (const socket of room.clients.values()) {
    if (socket !== except) send(socket, payload);
  }
}

function leaveRoom(socket, notifyClient = true) {
  const room = socket.room;
  if (!room) return;
  socket.room = null;
  const wasHost = room.host === socket;
  if (wasHost) {
    tellRoom(room, { type: 'roomClosed', reason: 'The room host left. The room has closed.' }, socket);
    for (const member of room.clients.values()) member.room = null;
    rooms.delete(room.code);
  } else {
    room.clients.delete(socket.slot);
    room.ready.delete(socket.slot);
    tellRoom(room, {
      type: 'playerLeft',
      slot: socket.slot,
      players: roomPlayers(room)
    });
    tellRoom(room, { type: 'roomRoster', players: roomPlayers(room) });
    maybeStart(room);
  }
  if (notifyClient) send(socket, { type: 'leftRoom' });
  updateRoomLists();
}

function sendError(socket, message) {
  send(socket, { type: 'error', message });
}

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host || 'localhost'}`).pathname);
  } catch {
    response.writeHead(400).end('Bad request');
    return;
  }

  if (pathname === '/health') {
    response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ ok: true, rooms: rooms.size }));
    return;
  }

  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, relative);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  fs.stat(filePath, (statError, stat) => {
    if (statError || !stat.isFile()) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    response.writeHead(200, {
      'content-type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'cache-control': path.extname(filePath) === '.html' ? 'no-store' : 'public, max-age=3600',
      'x-content-type-options': 'nosniff'
    });
    fs.createReadStream(filePath).pipe(response);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 128 * 1024 });

wss.on('connection', socket => {
  socket.room = null;
  socket.slot = -1;
  send(socket, { type: 'welcome' });

  socket.on('message', raw => {
    let message;
    try {
      message = JSON.parse(raw.toString('utf8'));
    } catch {
      sendError(socket, 'That message could not be read.');
      return;
    }
    if (!message || typeof message.type !== 'string') return;

    switch (message.type) {
      case 'listRooms':
        send(socket, { type: 'roomList', rooms: publicRooms() });
        break;

      case 'createRoom': {
        if (socket.room) leaveRoom(socket, false);
        const code = makeCode();
        const room = {
          code,
          isPublic: message.isPublic !== false,
          host: socket,
          clients: new Map(),
          ready: new Map(),
          started: false,
          stage: 1,
          state: null,
          chatHistory: []
        };
        socket.room = room;
        socket.slot = 0;
        room.clients.set(0, socket);
        rooms.set(code, room);
        send(socket, {
          type: 'roomCreated',
          code,
          slot: 0,
          isHost: true,
          players: roomPlayers(room)
        });
        updateRoomLists();
        break;
      }

      case 'joinRoom': {
        if (socket.room) leaveRoom(socket, false);
        const code = String(message.code || '').replace(/[^0-9]/g, '').slice(0, 4);
        const room = rooms.get(code);
        if (!room) {
          sendError(socket, 'Room not found. Check the code and try again.');
          break;
        }
        if (room.clients.size >= 4) {
          sendError(socket, 'That room is full.');
          break;
        }
        let slot = 0;
        while (room.clients.has(slot) && slot < 4) slot++;
        if (slot >= 4) {
          sendError(socket, 'That room is full.');
          break;
        }
        socket.room = room;
        socket.slot = slot;
        room.clients.set(slot, socket);
        const players = roomPlayers(room);
        send(socket, { type: 'joined', code, slot, isHost: false, started: room.started, stage: room.stage, players, chatHistory: room.chatHistory.slice(-25) });
        tellRoom(room, { type: 'playerJoined', slot, players }, socket);
        tellRoom(room, { type: 'roomRoster', players });
        if (room.state) send(socket, { type: 'state', state: room.state });
        updateRoomLists();
        break;
      }

      case 'ready': {
        const room = socket.room;
        if (!room || room.started || !Number.isInteger(socket.slot)) break;
        room.ready.set(socket.slot, message.ready === true);
        tellRoom(room, { type: 'roomRoster', players: roomPlayers(room) });
        maybeStart(room);
        break;
      }

      case 'stage': {
        const room = socket.room;
        if (!room || socket !== room.host || room.started || ![1, 2, 3, 4, 5].includes(message.stage)) break;
        room.stage = message.stage;
        tellRoom(room, { type: 'stage', stage: room.stage }, socket);
        break;
      }

      // The host sends everybody back to the room screen (ready flags reset, stage can be changed again).
      case 'toLobby': {
        const room = socket.room;
        if (!room || socket !== room.host || !room.started) break;
        room.started = false; room.state = null; room.ready.clear();
        if ([1, 2, 3, 4, 5].includes(message.stage)) room.stage = message.stage;
        tellRoom(room, { type: 'lobby', stage: room.stage, players: roomPlayers(room) });
        updateRoomLists();
        break;
      }

      case 'typing': {
        const room = socket.room;
        if (!room || !Number.isInteger(socket.slot)) break;
        tellRoom(room, { type: 'typing', slot: socket.slot, on: message.on === true }, socket);
        break;
      }

      case 'input': {
        const room = socket.room;
        if (!room || socket === room.host || !room.host || room.host.readyState !== WebSocket.OPEN) break;
        const input = message.input || {};
        send(room.host, {
          type: 'remoteInput',
          slot: socket.slot,
          input: { l: !!input.l, r: !!input.r, j: !!input.j, gr: !!input.gr }
        });
        break;
      }

      case 'chat': {
        const room = socket.room;
        if (!room || !Number.isInteger(socket.slot) || socket.slot < 0 || socket.slot > 3) break;
        const text = String(message.text || '')
          .replace(/[\u0000-\u001f\u007f]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 80);
        if (!text) break;
        const now = Date.now();
        if (socket.lastChatAt && now - socket.lastChatAt < 250) break;
        socket.lastChatAt = now;
        const entry = { slot: socket.slot, text, timestamp: now };
        room.chatHistory.push(entry);
        if (room.chatHistory.length > 25) room.chatHistory.shift();
        tellRoom(room, { type: 'chat', ...entry });
        break;
      }

      case 'state': {
        const room = socket.room;
        if (!room || !room.started || socket !== room.host || !message.state || typeof message.state !== 'object') break;
        // Keep the last valid host snapshot for players who join mid-game.
        const serialized = JSON.stringify(message.state);
        if (serialized.length > 100 * 1024) break;
        room.state = message.state;
        tellRoom(room, { type: 'state', state: room.state }, socket);
        break;
      }

      case 'leaveRoom':
        leaveRoom(socket, true);
        break;

      default:
        sendError(socket, 'Unknown multiplayer command.');
    }
  });

  socket.on('close', () => leaveRoom(socket, false));
  socket.on('error', () => leaveRoom(socket, false));
});

server.listen(PORT, HOST, () => {
  console.log(`Syobon Party Online is running at http://localhost:${PORT}`);
  console.log('Share the hosted website URL with players after deploying this server.');
});

function shutdown() {
  for (const room of rooms.values()) {
    tellRoom(room, { type: 'roomClosed', reason: 'The multiplayer server is restarting.' });
  }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
