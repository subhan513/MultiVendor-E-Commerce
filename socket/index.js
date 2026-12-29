require("dotenv").config();
const socketIO = require("socket.io");
const http = require("http");
const express = require("express");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
// No cookies or credentials cross this connection (the user id is supplied by
// the client in "addUser"), so a permissive origin is safe here. Set
// SOCKET_ALLOWED_ORIGIN to lock it down to a specific frontend host.
const allowedOrigin = process.env.SOCKET_ALLOWED_ORIGIN || "*";

const io = socketIO(server, {
  cors: {
    origin: allowedOrigin,
    credentials: false,
  },
  // Allow the polling fallback: some networks and proxies block raw websockets.
  transports: ["websocket", "polling"],
  pingTimeout: 25000,
});

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Socket server is running" });
});

// Platform health checks.
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    connectedUsers: users.length,
    uptimeSeconds: Math.round(process.uptime()),
  });
});


// ================= USERS =================
let users = [];

const addUser = (userId, socketId) => {
  const idx = users.findIndex((user) => user.userId === userId);
  if (idx !== -1) {
    users[idx].socketId = socketId;
  } else {
    users.push({ userId, socketId });
  }
};

const removeUser = (socketId) => {
  users = users.filter((user) => user.socketId !== socketId);
};

const getUser = (receiverId) => {
  return users.find((user) => user.userId === receiverId);
};


// ================= MESSAGES =================
const messages = {}; // ephemeral per-receiver delivery buffer
const MAX_BUFFERED_MESSAGES = 200;

let messageSequence = 0;

const createMessage = ({ senderId, reciverId, text, images }) => ({
  // Date.now() alone collides when two messages land in the same millisecond,
  // which then makes "messageSeen" mark the wrong message.
  id: `${Date.now()}-${++messageSequence}`,
  senderId,
  reciverId,
  text,
  images,
  seen: false,
});


// ================= SOCKET =================
io.on("connection", (socket) => {
  console.log("User Connected:", socket.id);

  // ADD USER
  socket.on("addUser", (userId) => {
    addUser(userId, socket.id);
    io.emit("getUsers", users);
  });

  // SEND MESSAGE
  socket.on("sendMessage", ({ senderId, reciverId, text, images }) => {
    const message = createMessage({ senderId, reciverId, text, images });
    const user = getUser(reciverId);

    // This store is an ephemeral delivery buffer; the durable copy is written
    // by the API. Cap it so a long-lived process cannot grow unbounded.
    if (!messages[reciverId]) {
      messages[reciverId] = [];
    }
    messages[reciverId].push(message);
    if (messages[reciverId].length > MAX_BUFFERED_MESSAGES) {
      messages[reciverId].splice(
        0,
        messages[reciverId].length - MAX_BUFFERED_MESSAGES,
      );
    }

    // send to receiver
    if (user) {
      io.to(user.socketId).emit("getMessage", message);
    }
  });

  // MESSAGE SEEN
  socket.on("messageSeen", ({ senderId, reciverId, messageId }) => {
    const sender = getUser(senderId);

    if (messages[reciverId]) {
      const message = messages[reciverId].find(
        (msg) => msg.id === messageId
      );

      if (message) {
        message.seen = true;

        // notify sender
        if (sender) {
          io.to(sender.socketId).emit("messageSeen", {
            senderId,
            reciverId,
            messageId,
          });
        }
      }
    }
  });

  // UPDATE LAST MESSAGE
  socket.on("updateLastMessage", ({ lastMessage, LastMessageId }) => {
    io.emit("getLastMessage", {
      lastMessage,
      LastMessageId,
    });
  });

  socket.on("error", (err) => {
    console.error("Socket error:", socket.id, err?.message);
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("User Disconnected:", socket.id);
    removeUser(socket.id);
    io.emit("getUsers", users);
  });
});


// ================= SERVER =================
const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});