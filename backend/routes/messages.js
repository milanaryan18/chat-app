const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const { protect } = require("../middleware/auth");

// Generate consistent roomId for two users
const getRoomId = (userId1, userId2) => {
  return [userId1, userId2].sort().join("_");
};

// @route   GET /api/messages/:userId
// @desc    Get conversation between logged in user and another user
router.get("/:userId", protect, async (req, res) => {
  try {
    const roomId = getRoomId(req.user._id.toString(), req.params.userId);

    const messages = await Message.find({ roomId })
      .populate("sender", "username avatar")
      .populate("receiver", "username avatar")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/messages
// @desc    Save a message to DB
router.post("/", protect, async (req, res) => {
  try {
    const { receiverId, content, messageType } = req.body;

    const roomId = getRoomId(req.user._id.toString(), receiverId);

    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      roomId,
      content,
      messageType: messageType || "text",
    });

    const populatedMessage = await message.populate([
      { path: "sender", select: "username avatar" },
      { path: "receiver", select: "username avatar" },
    ]);

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/messages/read/:userId
// @desc    Mark messages as read
router.put("/read/:userId", protect, async (req, res) => {
  try {
    const roomId = getRoomId(req.user._id.toString(), req.params.userId);

    await Message.updateMany(
      { roomId, receiver: req.user._id, read: false },
      { read: true }
    );

    res.json({ message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
