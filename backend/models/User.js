const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      unique: true,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "employee"],
      default: "employee",
    },

    // 🆕 DEFAULT WORK MODE
    defaultWorkMode: {
      type: String,
      enum: ["OFFICE", "WFH"],
      default: "OFFICE",
    },

    // 🆕 LEAVE BALANCE
    leaveBalance: {
      casual: {
        type: Number,
        default: 12, // yearly
      },
      sick: {
        type: Number,
        default: 8,
      },
      unpaid: {
        type: Number,
        default: 0,
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
