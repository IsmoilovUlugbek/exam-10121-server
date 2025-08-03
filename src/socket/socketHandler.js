const User = require("../models/userModel");
const GroupMessage = require("../models/groupMessageModelUlugbek");
const Group = require("../models/grepaModel1012Ulugbek");

const {
  handleSendMessage,
  handleDisconnect,
} = require("../controllers/chatController");

const {
  handleCall,
  handleOffer,
  handleAnswer,
  handleCandidate,
  handleCallCancel,
  handleCallRejected,
  handleCallAccepted,
  handleCallEnded,
} = require("../controllers/callController");

const {
  handleBan,
  handleUnban,
  handleMute,
  handleUnmute,
  handleSetRole,
} = require("../controllers/adminController");

// Global user list (RAM)
let onlineUsers = [];

const socketHandler = async (io) => {
  const users = await User.find({});
  onlineUsers = users.map((user) => ({
    _id: user._id.toString(),
    username: user.username,
    profileImage: user.profileImage,
    email: user.email,
    grade: user.grade,
    role: user.role,
    isBan: user.isBan,
    isMute: user.isMute,
    warn: user.warn,
    status: false,
    socketId: null,
  }));

  io.on("connection", (socket) => {
    console.log(`🔌 Ulandi: ${socket.id}`);

    socket.on("connected", (user) => {
      const existingUser = onlineUsers.find((u) => u._id === user._id);
      if (existingUser) {
        existingUser.socketId = socket.id;
        existingUser.status = true;
        existingUser.username = user.username;
        existingUser.email = user.email;
        existingUser.profileImage = user.profileImage;
        existingUser.role = user.role;
      } else {
        onlineUsers.push({
          _id: user._id,
          username: user.username,
          email: user.email,
          profileImage: user.profileImage,
          socketId: socket.id,
          role: user.role,
          status: true,
        });
      }
      io.emit("users", onlineUsers);
    });

    // Подключение к группе
    socket.on("join_group", async ({ groupId, userId }) => {
      const group = await Group.findById(groupId);
      if (group && group.members.includes(userId)) {
        socket.join(groupId); // Подключаем к комнате группы
        // Отправляем историю сообщений
        const messages = await GroupMessage.find({ group: groupId }).populate("sender", "username");
        socket.emit("load_group_messages", { groupId, messages });
      }
    });

    // Отправка группового сообщения
    socket.on("send_group_message", async (data) => {
      try {
        const message = await GroupMessage.create({
          group: data.groupId,
          sender: data.sender,
          text: data.text,
        });
        const group = await Group.findById(data.groupId);
        if (!group) return;

        const populatedMessage = await GroupMessage.findById(message._id).populate("sender", "username");
        group.members.forEach((memberId) => {
          const user = onlineUsers.find((u) => u._id === memberId.toString() && u.socketId);
          if (user && user.socketId) {
            io.to(user.socketId).emit("receive_group_message", populatedMessage);
          }
        });
      } catch (e) {
        console.log("Ошибка при отправке группового сообщения:", e);
      }
    });

    socket.on("send_message", (data) =>
      handleSendMessage(socket, data, onlineUsers, io)
    );

    socket.on("ban", (data) => handleBan(socket, data, onlineUsers, io));
    socket.on("unban", (data) => handleUnban(socket, data, onlineUsers, io));
    socket.on("mute", (data) => handleMute(socket, data, onlineUsers, io));
    socket.on("unmute", (data) => handleUnmute(socket, data, onlineUsers, io));
    socket.on("setAdmin", (data) => handleSetRole(socket, data, onlineUsers, io));

    socket.on("call", (data) => handleCall(io, onlineUsers, data, socket));
    socket.on("make_offer", (data) => handleOffer(io, data));
    socket.on("make_answer", (data) => handleAnswer(io, data));
    socket.on("ice_candidate", (data) => handleCandidate(io, data));
    socket.on("cancel_call", (data) => handleCallCancel(io, data));
    socket.on("reject_call", (data) => handleCallRejected(io, data));
    socket.on("accept_call", (data) => handleCallAccepted(io, data));
    socket.on("end_call", (data) => handleCallEnded(io, data));

    socket.on("disconnect", () => handleDisconnect(socket, onlineUsers, io));
  });
};

module.exports = socketHandler;