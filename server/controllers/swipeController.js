const Swipe = require("../models/Swipe");
const Connection = require("../models/Connection");
const Notification = require("../models/Notification");
const User = require("../models/User");

exports.saveSwipe = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { targetId, direction } = req.body;

    if (!targetId || !["left", "right"].includes(direction)) {
      return res.status(400).json({ message: "targetId and direction are required" });
    }
    if (targetId === userId) {
      return res.status(400).json({ message: "Cannot swipe your own profile" });
    }

    const targetUser = await User.exists({ _id: targetId });
    if (!targetUser) return res.status(404).json({ message: "Target user not found" });

    await Swipe.findOneAndUpdate(
      { user: userId, target: targetId },
      { direction },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (direction === "right") {
      const existingConnection = await Connection.findOne({
        $or: [
          { requester: userId, recipient: targetId },
          { requester: targetId, recipient: userId }
        ]
      });

      if (!existingConnection) {
        await Connection.create({ requester: userId, recipient: targetId, status: "pending" });
        await Notification.create({
          user: targetId,
          actor: userId,
          type: "connection_request",
          message: "sent you a connection request"
        });
      }
    }

    res.json({ targetId, direction, message: "Swipe saved" });
  } catch (err) {
    next(err);
  }
};

exports.getMySwipes = async (req, res, next) => {
  try {
    const swipes = await Swipe.find({ user: req.user.id }).select("target direction updatedAt");
    res.json(swipes);
  } catch (err) {
    next(err);
  }
};
