const Connection = require("../models/Connection");
const Message = require("../models/Message");
const User = require("../models/User");
const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (err) {
    return false;
  }
};

const hasAcceptedConnection = async (userA, userB) =>
  Boolean(await Connection.findOne({
    status: "accepted",
    $or: [
      { requester: userA, recipient: userB },
      { requester: userB, recipient: userA }
    ]
  }).select("_id"));

const getConversation = async (req, res, next) => {
  try {
    const currentUser = req.user.id;
    const otherUser = req.params.userId;

    const canChat = await hasAcceptedConnection(currentUser, otherUser);
    if (!canChat) {
      return res.status(403).json({ message: "You can only chat with accepted connections" });
    }

    const messages = await Message.find({
      $or: [
        { sender: currentUser, receiver: otherUser },
        { sender: otherUser, receiver: currentUser }
      ]
    })
      .sort({ createdAt: 1 })
      .limit(300);

    res.json(messages);
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const sender = req.user.id;
    const receiver = req.params.userId;
    const text = String(req.body?.text || "").trim();
    const uploadedFile = req.file;
    const attachmentUrl = uploadedFile
      ? `${req.protocol}://${req.get("host")}/uploads/chat/${uploadedFile.filename}`
      : String(req.body?.attachmentUrl || "").trim();
    const attachmentName = String(req.body?.attachmentName || "").trim();
    const attachmentType = String(req.body?.attachmentType || "other").trim().toLowerCase();

    if (!text && !attachmentUrl) return res.status(400).json({ message: "Message text or attachment is required" });
    if (sender === receiver) return res.status(400).json({ message: "Cannot message yourself" });
    if (attachmentUrl && !isValidHttpUrl(attachmentUrl)) {
      return res.status(400).json({ message: "Attachment URL must be a valid http/https link" });
    }

    const receiverExists = await User.exists({ _id: receiver });
    if (!receiverExists) return res.status(404).json({ message: "User not found" });

    const canChat = await hasAcceptedConnection(sender, receiver);
    if (!canChat) {
      return res.status(403).json({ message: "You can only chat with accepted connections" });
    }

    const safeType = ["resume", "document", "image", "link", "other"].includes(attachmentType)
      ? attachmentType
      : "other";

    const message = await Message.create({
      sender,
      receiver,
      text,
      attachment: attachmentUrl
        ? {
            name: attachmentName || uploadedFile?.originalname || "Shared file",
            url: attachmentUrl,
            type: safeType
          }
        : undefined
    });

    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
};

module.exports = { getConversation, sendMessage };
