const mongoose = require("mongoose");

const grepaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
    default: "No description",
  },
  avatar: {
    type: String,
    default:
      "https://static.vecteezy.com/system/resources/thumbnails/024/624/549/small_2x/3d-rendering-person-icon-3d-render-blue-user-sign-icon-png.png",
  },
  members: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "userWS1012",
    },
  ],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userWS1012",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// ✅ Экспортируем модель, а не схему
module.exports = mongoose.model("Group1012", grepaSchema);
