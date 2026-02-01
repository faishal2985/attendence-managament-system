const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // 🔹 Attendance Date
    date: {
      type: Date,
      required: true,
    },

    checkIn: {
      type: String,
      default: null,
    },

    checkOut: {
      type: String,
      default: null,
    },

    totalHours: {
      type: String,
      default: null,
    },

    status: {
      type: String,
      enum: ["Present", "Absent"],
      default: "Absent",
    },

    // 🔹 Reason (Leave / Weekend / Holiday etc.)
    reason: {
      type: String,
      enum: ["Leave", "Absent", "Weekend", "Holiday"],
      default: "Absent",
    },

    // 🆕 WORK MODE (Office / WFH)
    workMode: {
      type: String,
      enum: ["OFFICE", "WFH"],
      required: true,
    },

    // 🆕 Admin manual override
    isOverride: {
      type: Boolean,
      default: false,
    },

    // 🆕 Location tracking (optional)
    location: {
      lat: {
        type: Number,
        default: null,
      },
      lng: {
        type: Number,
        default: null,
      },
    },

    // 🆕 Device info (Browser / Mobile / OS)
    deviceInfo: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
