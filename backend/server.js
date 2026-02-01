require("dotenv").config();   // 🔥 MUST BE FIRST

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// ✅ DB connect
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ ROUTES
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/attendance", require("./routes/attendanceRoutes"));
app.use("/api/leave", require("./routes/leaveRoutes"));
app.use("/api/holidays", require("./routes/holidayRoutes"));


// 🔥🔥 YE LINE ADD KARO (cron load karne ke liye)
require("./cron/attendanceCron");

// ✅ SERVER START
app.listen(5000, () => console.log("Server running on port 5000"));
