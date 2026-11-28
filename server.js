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

function cleanName(value) {
  const name = String(value || 'Cat').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
  return name || 'Cat';
}

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code;
  do {
    const bytes = crypto.randomBytes(6);
    code = Array.from(bytes, byte => alphabet[byte % alphabet.length]).join('');
  } while (rooms.has(code));
  return code;
}

function roomPlayers(room) {
  return [...room.clients.entries()].map(([slot, socket]) => ({
    slot,
    name: socket.playerName || 'Cat',
    ready: !!socket.ready
  })).sort((a, b) => a.slot - b.slot);
}

function publicRooms() {
  return [...rooms.values()]
    .filter(room => room.isPublic && room.clients.size > 0 && room.clients.size < 4)
    .map(room => ({
      code: room.code,
      hostName: room.hostName,
      players: room.clients.size,
      maxPlayers: 4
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
    tellRoom(room, {
      type: 'playerLeft',
      slot: socket.slot,
      players: roomPlayers(room)
    });
    tellRoom(room, { type: 'roomRoster', players: roomPlayers(room) });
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
  socket.playerName = 'Cat';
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
        const name = cleanName(message.name);
        const room = {
          code,
          isPublic: message.isPublic === true,
          host: socket,
          hostName: name,
          clients: new Map(),
          chat: [],
          state: null
        };
        socket.room = room;
        socket.slot = 0;
        socket.ready = false;
        socket.playerName = name;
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
        const code = String(message.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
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
        socket.ready = false;
        socket.playerName = cleanName(message.name);
        room.clients.set(slot, socket);
        const players = roomPlayers(room);
        send(socket, { type: 'joined', code, slot, isHost: false, players, chatHistory: room.chat });
        tellRoom(room, { type: 'playerJoined', slot, name: socket.playerName, players }, socket);
        tellRoom(room, { type: 'roomRoster', players });
        if (room.state) send(socket, { type: 'state', state: room.state });
        updateRoomLists();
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

      case 'state': {
        const room = socket.room;
        if (!room || socket !== room.host || !message.state || typeof message.state !== 'object') break;
        // Keep the last valid host snapshot for players who join mid-game.
        const serialized = JSON.stringify(message.state);
        if (serialized.length > 100 * 1024) break;
        room.state = message.state;
        tellRoom(room, { type: 'state', state: room.state }, socket);
        break;
      }

      case 'ready': {
        const room = socket.room;
        if (!room) break;
        socket.ready = message.ready === true;
        tellRoom(room, { type: 'roomRoster', players: roomPlayers(room) });
        break;
      }

      case 'chat': {
        const room = socket.room;
        if (!room) break;
        const text = String(message.text || '').replace(/[<>]/g, '').trim().slice(0, 100);
        if (!text) break;
        const entry = { slot: socket.slot, text };
        room.chat.push(entry);
        if (room.chat.length > 20) room.chat.shift();
        tellRoom(room, { type: 'chat', ...entry });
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
