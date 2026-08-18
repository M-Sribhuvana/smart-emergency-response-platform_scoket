// ============================================================
// server.js — Entry point (Member 3 sets this up for sockets)
// Member 2 builds most of this, but Member 3 needs to plug in
// Socket.io here. Show this to Member 2 for integration.
// ============================================================

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { initSocket } = require("./socketHandler");

const app = express();
const httpServer = http.createServer(app); // wrap express in http server

// Socket.io attaches to the http server, NOT express directly
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000", // React frontend URL
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

// Hand io to socket handler
initSocket(io);

// Make io available to route controllers (for Member 2 to emit from APIs)
app.set("io", io);

// Simple test route
app.get("/", (req, res) => res.send("Emergency Server Running"));

// Member 2 plugs in their routes here:
// app.use("/api/auth", authRoutes);
// app.use("/api/alerts", alertRoutes);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});