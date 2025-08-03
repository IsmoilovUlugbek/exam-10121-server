const express = require("express");
const groupMessageModel = require("../models/groupMessageModelUlugbek");

const router = express.Router();

// Получить все сообщения группы
router.get('/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    const messages = await groupMessageModel.find({ group: groupId }).sort({ timeStamp: 1 });
    res.status(200).json(messages);
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// Отправить сообщение в группу
router.post('/:groupId', async (req, res) => {
  try {
    const { groupId } = req.params;
    const { sender, text } = req.body;
    const message = await groupMessageModel.create({ group: groupId, sender, text });
    res.status(201).json(message);
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;