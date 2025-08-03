const mongoose = require("mongoose");

const groupMessageModelUlugbek = mongoose.Schema({
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "grepaModel1012Ulugbek",
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "userWS1012",
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  timeStamp: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("groupMessageModelUlugbek", groupMessageModelUlugbek);