const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

// Подключение к базе
const connectDB = require("./config/database");

// Роуты
const authRoutes = require("./routes/authRoutes");
const messageRoutes = require("./routes/messageRouter");
const groupRouter = require("./routes/groupRouter");
const groupMessageRouter = require("./routes/groupMessageRouter");

// Socket handler
const socketHandler = require("./socket/socketHandler");

const app = express();
const server = http.createServer(app);

// Настройки socket.io
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Подключение к MongoDB
connectDB();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://mars-messanger.onrender.com",
    ],
  })
);
app.use(express.json());

// Роуты API
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/message", messageRoutes);
app.use("/api/v1/group", groupRouter);
app.use("/api/v1/group-message", groupMessageRouter);

// Socket.io логика
socketHandler(io);

// Тестовый маршрут
app.get("/", (req, res) => {
  res.send("💬 Real-Time Chat Backend is Running...");
});

// Запуск сервера
server.listen(8000, () => {
  console.log("🚀 Server listening on http://localhost:8000");
});
