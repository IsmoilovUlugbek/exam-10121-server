const express = require("express");
const grepaModel = require("../models/grepaModel1012Ulugbek");

const router = express.Router();

// Создать группу
router.post("/", async (req, res) => {
  try {
    const { name, description, avatar, owner } = req.body;
    const group = await grepaModel.create({
      name,
      description,
      avatar,
      owner,
      members: [owner],
    });
    res.status(201).json(group);
  } catch (e) {
    console.error("Ошибка при создании группы:", e);
    res.status(500).json({ error: "Server error", details: e.message });
  }
});

// Получить все группы
router.get("/", async (req, res) => {
  try {
    const groups = await grepaModel.find().populate("members owner");
    res.status(200).json(groups);
  } catch (e) {
    console.error("Ошибка при получении групп:", e);
    res.status(500).json({ error: "Server error", details: e.message });
  }
});

// Добавить участника в группу
router.post("/:groupId/add", async (req, res) => {
  try {
    const { groupId } = req.params;
    const { userId } = req.body;
    const group = await grepaModel.findByIdAndUpdate(
      groupId,
      { $addToSet: { members: userId } },
      { new: true }
    ).populate("members owner");
    res.status(200).json(group);
  } catch (e) {
    console.error("Ошибка при добавлении участника:", e);
    res.status(500).json({ error: "Server error", details: e.message });
  }
});

module.exports = router;
