const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/roleMiddleware");
const Leave = require("../models/Leave");

const {
  applyLeave,
  myLeaves,
  updateLeaveStatus,
} = require("../controllers/leaveController");

// ================= EMPLOYEE =================

// Apply leave
router.post("/apply", auth, applyLeave);

// Employee ke apne leaves
router.get("/my", auth, myLeaves);

// ================= ADMIN =================

// 🔥 ADMIN: ALL LEAVES
router.get("/all", auth, admin, async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate("user")
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to fetch leaves" });
  }
});

// 🔥 APPROVE / REJECT LEAVE
router.put("/:id", auth, admin, updateLeaveStatus);

// 🔥 DELETE LEAVE (ADMIN)
router.delete("/:id", auth, admin, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ msg: "Leave not found" });
    }

    await Leave.findByIdAndDelete(req.params.id);
    res.json({ msg: "Leave deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to delete leave" });
  }
});

module.exports = router;
