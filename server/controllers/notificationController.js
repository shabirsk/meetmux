const Notification = require("../models/Notification");

const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .populate("actor", "name email role headline profilePhoto")
      .populate("post", "content")
      .populate("job", "title company")
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ user: req.user.id, read: false });
    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
};

const markNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, read: false }, { read: true });
    res.json({ message: "Notifications marked as read" });
  } catch (err) {
    next(err);
  }
};

module.exports = { getNotifications, markNotificationsRead };
