// ============================================================
// socketHandler.js — MEMBER 3 CORE FILE
// This is the BRAIN of real-time communication.
// All live alert broadcasting happens here.
// ============================================================

const connectedUsers = new Map();      // userId → socketId
const connectedResponders = new Map(); // responderId → socketId

/**
 * Main function called from server.js
 * io = the Socket.io server instance
 */
function initSocket(io) {
  io.on("connection", (socket) => {
    console.log(`✅ New socket connected: ${socket.id}`);

    // --------------------------------------------------------
    // EVENT: user or responder identifies themselves on connect
    // --------------------------------------------------------
    socket.on("register", ({ userId, role }) => {
      socket.userId = userId;
      socket.role = role;

      if (role === "responder") {
        connectedResponders.set(userId, socket.id);
        socket.join("responders"); // join a room called "responders"
        console.log(`🚑 Responder registered: ${userId}`);
      } else {
        connectedUsers.set(userId, socket.id);
        socket.join(`user_${userId}`); // personal room for victim
        console.log(`👤 User registered: ${userId}`);
      }
    });

    // --------------------------------------------------------
    // EVENT: SOS alert triggered (sent from backend API)
    // --------------------------------------------------------
    socket.on("sos_triggered", (alertData) => {
      console.log("🚨 SOS triggered:", alertData);

      // Broadcast to ALL connected responders instantly
      io.to("responders").emit("new_alert", {
        alertId: alertData.alertId,
        type: alertData.type,         // "medical", "fire", "police"
        location: alertData.location, // { lat, lng }
        userId: alertData.userId,
        message: alertData.message,
        timestamp: new Date().toISOString(),
      });
    });

    // --------------------------------------------------------
    // EVENT: responder accepts an alert
    // --------------------------------------------------------
socket.on("accept_alert", ({ alertId, responderId, responderLocation, userId }) => {
  console.log(`✅ Alert ${alertId} accepted by ${responderId}`);

  // Notify the victim directly via their room (no DB needed)
  io.to(`user_${userId}`).emit("responder_assigned", {
    alertId,
    responderId,
    responderLocation,
    message: "A responder is on the way!",
  });

  // Tell all responders this alert is taken
  io.to("responders").emit("alert_taken", { alertId, responderId });
});
    // --------------------------------------------------------
    // EVENT: responder sends live GPS location update
    // --------------------------------------------------------
    socket.on("responder_location_update", ({ alertId, responderId, location }) => {
      // Broadcast location to the victim watching this alert
      io.to(`alert_${alertId}`).emit("live_location", {
        responderId,
        location, // { lat, lng }
        timestamp: new Date().toISOString(),
      });
    });

    // --------------------------------------------------------
    // EVENT: victim joins specific alert room (to receive updates)
    // --------------------------------------------------------
    socket.on("join_alert_room", ({ alertId }) => {
      socket.join(`alert_${alertId}`);
      console.log(`📍 Socket ${socket.id} joined alert room: ${alertId}`);
    });

    // --------------------------------------------------------
    // EVENT: alert is resolved
    // --------------------------------------------------------
    socket.on("alert_resolved", ({ alertId }) => {
      io.to(`alert_${alertId}`).emit("alert_closed", {
        alertId,
        message: "Emergency resolved. Stay safe.",
      });
      io.to("responders").emit("alert_closed", { alertId });
    });

    // --------------------------------------------------------
    // EVENT: client disconnects
    // --------------------------------------------------------
    socket.on("disconnect", () => {
      connectedUsers.delete(socket.userId);
      connectedResponders.delete(socket.userId);
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
}

// Helper — In real app this comes from DB (alert → userId mapping)
function getUserSocketByAlertId(alertId) {
  // Placeholder: replace with DB lookup
  return null;
}

module.exports = { initSocket };