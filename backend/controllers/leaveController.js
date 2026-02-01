const Leave = require("../models/Leave");
const Attendance = require("../models/Attendance");

// ================= APPLY LEAVE =================
exports.applyLeave = async (req, res) => {
  try {
    const { fromDate, toDate, type, reason } = req.body;

    if (!fromDate || !toDate || !type) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    const leave = await Leave.create({
      user: req.user.id,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate),
      type,
      reason,
      status: "Pending",
    });

    res.json({ msg: "Leave applied", leave });
  } catch (err) {
    res.status(500).json({ msg: "Failed to apply leave" });
  }
};

// ================= MY LEAVES =================
exports.myLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ user: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch leaves" });
  }
};

// ================= ADMIN: APPROVE / REJECT =================
exports.updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const leave = await Leave.findById(req.params.id).populate("user");
    if (!leave) {
      return res.status(404).json({ msg: "Leave not found" });
    }

    leave.status = status;
    await leave.save();

    // ✅ If approved → mark attendance for FULL DATE RANGE
    if (status === "Approved") {
      // 🔑 Normalize dates (IMPORTANT)
      let current = new Date(leave.fromDate);
      current.setHours(0, 0, 0, 0);

      const end = new Date(leave.toDate);
      end.setHours(0, 0, 0, 0);

      while (current <= end) {
        const dayStart = new Date(current);
        dayStart.setHours(0, 0, 0, 0);

        const dayEnd = new Date(current);
        dayEnd.setHours(23, 59, 59, 999);

        await Attendance.findOneAndUpdate(
          {
            user: leave.user._id,
            date: { $gte: dayStart, $lte: dayEnd },
          },
          {
            user: leave.user._id,
            date: dayStart,
            status: "Absent",
            reason: "Leave",
          },
          { upsert: true }
        );

        // ➕ next day
        current.setDate(current.getDate() + 1);
      }
    }

    res.json({ msg: `Leave ${status} successfully`, leave });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to update leave" });
  }
};
