require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const connectDB = require("./config/db");
const setupSocketIO = require("./socket/socketHandler");

const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

// Setup Socket.IO
const io = setupSocketIO(server);

// Make io accessible to routes
app.set('io', io);

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/teachers", require("./routes/teachers"));
app.use("/api/help-requests", require("./routes/helpRequests"));
app.use("/api/problems", require("./routes/problems"));
app.use("/api/submissions", require("./routes/submissions"));
app.use("/api/chat", require("./routes/chat"));
app.use("/api/users", require("./routes/users"));
app.use("/api/streaks", require("./routes/streaks"));
app.use("/api/withdrawals", require("./routes/withdrawals"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/user-profile", require("./routes/userProfile"));

app.get("/", (req, res) => {
  res.json({ message: "Backend is running 🚀", timestamp: new Date() });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🔌 Socket.IO ready for connections`);
});
