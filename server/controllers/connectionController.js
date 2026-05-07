const Connection = require("../models/Connection");
const User = require("../models/User");
const Notification = require("../models/Notification");

const userFields = "name email role headline company skills interests location profilePhoto";

const findConnectionBetween = (userA, userB) =>
  Connection.findOne({
    $or: [
      { requester: userA, recipient: userB },
      { requester: userB, recipient: userA }
    ]
  });

const sendConnection = async (req, res, next) => {
  try {
    const requester = req.user.id;
    const recipient = req.params.userId;

    console.log('🔍 BACKEND DEBUG: Send connection called');
    console.log('🔍 BACKEND DEBUG: requester =', requester);
    console.log('🔍 BACKEND DEBUG: recipient =', recipient);

    if (requester === recipient) {
      return res.status(400).json({ message: "You cannot connect with yourself" });
    }

    const recipientExists = await User.exists({ _id: recipient });
    console.log('🔍 BACKEND DEBUG: recipientExists =', !!recipientExists);
    if (!recipientExists) return res.status(404).json({ message: "User not found" });

    const existing = await findConnectionBetween(requester, recipient);
    console.log('🔍 BACKEND DEBUG: existing connection =', !!existing);
    if (existing) return res.json(existing);

    console.log('🔍 BACKEND DEBUG: Creating new connection...');
    const connection = await Connection.create({ requester, recipient });
    console.log('🔍 BACKEND DEBUG: Connection created =', connection._id);
    
    console.log('🔍 BACKEND DEBUG: Creating notification...');
    const notification = await Notification.create({
      user: recipient,
      actor: requester,
      type: "connection_request",
      message: "sent you a connection request"
    });
    console.log('🔍 BACKEND DEBUG: Notification created =', notification._id);
    
    res.status(201).json(connection);
  } catch (err) {
    console.log('🔍 BACKEND DEBUG: Send connection error =', err);
    if (err.code === 11000) {
      return res.status(409).json({ message: "Connection request already exists" });
    }
    next(err);
  }
};

const acceptConnection = async (req, res, next) => {
  try {
    const currentUser = req.user.id;
    const otherUser = req.params.userId;

    console.log('🔍 BACKEND DEBUG: Accept connection called');
    console.log('🔍 BACKEND DEBUG: currentUser =', currentUser);
    console.log('🔍 BACKEND DEBUG: otherUser (from params) =', otherUser);
    console.log('🔍 BACKEND DEBUG: typeof otherUser =', typeof otherUser);

    // Look for connection where otherUser is the requester and currentUser is the recipient
    const connection = await Connection.findOne({
      requester: otherUser,
      recipient: currentUser,
      status: "pending"
    });

    // Also check if connection is already accepted
    const acceptedConnection = await Connection.findOne({
      requester: otherUser,
      recipient: currentUser,
      status: "accepted"
    });

    if (acceptedConnection) {
      console.log('🔍 BACKEND DEBUG: Connection already accepted');
      // Remove the notification since connection is already accepted
      await Notification.deleteMany({
        user: currentUser,
        actor: otherUser,
        type: "connection_request"
      });
      return res.json({ message: "Connection already exists", status: "accepted" });
    }

    console.log('🔍 BACKEND DEBUG: Connection found =', !!connection);
    if (connection) {
      console.log('🔍 BACKEND DEBUG: Connection details =', {
        id: connection._id,
        requester: connection.requester,
        recipient: connection.recipient,
        status: connection.status
      });
    }

    // Debug: Check ALL connections in database
    console.log('🔍 BACKEND DEBUG: Checking all connections...');
    const allConnections = await Connection.find({});
    console.log('🔍 BACKEND DEBUG: Total connections in DB =', allConnections.length);
    allConnections.forEach((conn, index) => {
      console.log(`🔍 BACKEND DEBUG: Connection ${index + 1}:`, {
        id: conn._id,
        requester: conn.requester,
        recipient: conn.recipient,
        status: conn.status
      });
    });

    if (!connection) {
      console.log('🔍 BACKEND DEBUG: Trying reverse direction...');
      // If not found, try the other direction (in case the notification structure is different)
      const reverseConnection = await Connection.findOne({
        requester: currentUser,
        recipient: otherUser,
        status: "pending"
      });
      
      console.log('🔍 BACKEND DEBUG: Reverse connection found =', !!reverseConnection);
      if (reverseConnection) {
        console.log('🔍 BACKEND DEBUG: Reverse connection details =', {
          id: reverseConnection._id,
          requester: reverseConnection.requester,
          recipient: reverseConnection.recipient,
          status: reverseConnection.status
        });
      }
      
      if (!reverseConnection) {
        console.log('🔍 BACKEND DEBUG: No connection found in either direction');
        return res.status(404).json({ message: "Pending connection request not found" });
      }
      
      reverseConnection.status = "accepted";
      await reverseConnection.save();
      
      // Create notification for the other user
      await Notification.create({
        user: otherUser,
        actor: currentUser,
        type: "connection_accepted",
        message: "accepted your connection request"
      });
      
      // Remove the original connection request notification
      await Notification.deleteMany({
        user: currentUser,
        actor: otherUser,
        type: "connection_request"
      });
      
      console.log('🔍 BACKEND DEBUG: Reverse connection accepted, chat access enabled');
      return res.json(reverseConnection);
    }

    connection.status = "accepted";
    await connection.save();
    
    // 🚀 CRITICAL: Create chat room when connection is accepted
    const Message = require("../models/Message");
    const User = require("../models/User");
    
    const currentUserData = await User.findById(currentUser).select("name");
    const otherUserData = await User.findById(otherUser).select("name");

    // Create welcome message to initiate chat
    await Message.create({
      sender: currentUser,
      receiver: otherUser,
      content: `Hi ${otherUserData.name}! Thanks for connecting. I'm excited to network with you!`,
      type: "text"
    });
    
    // Create notification for the other user
    await Notification.create({
      user: otherUser,
      actor: currentUser,
      type: "connection_accepted",
      message: "accepted your connection request - chat enabled!"
    });
    
    // Notify current user about chat being enabled
    await Notification.create({
      user: currentUser,
      actor: otherUser,
      type: "connection_accepted",
      message: `You're now connected with ${otherUserData.name} - chat enabled!`
    });
    
    // Remove the original connection request notification
    await Notification.deleteMany({
      user: currentUser,
      actor: otherUser,
      type: "connection_request"
    });
    
    console.log('🔍 BACKEND DEBUG: Connection accepted, chat room created and access enabled');
    res.json(connection);
  } catch (err) {
    next(err);
  }
};

const getConnections = async (req, res, next) => {
  try {
    const currentUser = req.user.id;
    const connections = await Connection.find({
      $or: [{ requester: currentUser }, { recipient: currentUser }]
    })
      .populate("requester", userFields)
      .populate("recipient", userFields)
      .sort({ updatedAt: -1 });

    const connected = [];
    const incoming = [];
    const outgoing = [];

    connections.forEach((connection) => {
      const requesterId = connection.requester._id.toString();
      const otherUser = requesterId === currentUser ? connection.recipient : connection.requester;
      const item = {
        _id: connection._id,
        status: connection.status,
        user: otherUser,
        direction: requesterId === currentUser ? "outgoing" : "incoming",
        createdAt: connection.createdAt,
        updatedAt: connection.updatedAt
      };

      if (connection.status === "accepted") connected.push(item);
      else if (item.direction === "incoming") incoming.push(item);
      else outgoing.push(item);
    });

    res.json({
      connected,
      incoming,
      outgoing,
      counts: {
        connected: connected.length,
        incoming: incoming.length,
        outgoing: outgoing.length
      }
    });
  } catch (err) {
    next(err);
  }
};

const rejectConnection = async (req, res, next) => {
  try {
    const currentUser = req.user.id;
    const otherUser = req.params.userId;

    // Look for connection where otherUser is the requester and currentUser is the recipient
    const connection = await Connection.findOne({
      requester: otherUser,
      recipient: currentUser,
      status: "pending"
    });

    if (!connection) {
      // If not found, try the other direction
      const reverseConnection = await Connection.findOne({
        requester: currentUser,
        recipient: otherUser,
        status: "pending"
      });
      
      if (!reverseConnection) {
        return res.status(404).json({ message: "Pending connection request not found" });
      }
      
      await reverseConnection.deleteOne();
      await Notification.create({
        user: otherUser,
        actor: currentUser,
        type: "connection_rejected",
        message: "declined your connection request"
      });
      return res.json({ message: "Connection request rejected", userId: otherUser });
    }

    await connection.deleteOne();
    await Notification.create({
      user: otherUser,
      actor: currentUser,
      type: "connection_rejected",
      message: "declined your connection request"
    });

    res.json({ message: "Connection request rejected", userId: otherUser });
  } catch (err) {
    next(err);
  }
};

module.exports = { sendConnection, acceptConnection, rejectConnection, getConnections };
