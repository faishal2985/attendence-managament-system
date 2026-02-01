const express = require("express");
const router = express.Router();

const {
  login,
  createEmployee,
  getEmployees,
  me,
} = require("../controllers/authController");

const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/roleMiddleware");

const User = require("../models/User"); // ✅ ADD THIS

// 🔐 LOGIN
router.post("/login", login);

// 👤 GET LOGGED IN USER PROFILE
router.get("/me", auth, me);

// 👨‍💼 ADMIN → CREATE EMPLOYEE
router.post("/create-employee", auth, admin, createEmployee);

// 👨‍💼 ADMIN → GET EMPLOYEES
router.get("/employees", auth, admin, getEmployees);

// ===============================
// 👨‍💼 ADMIN → UPDATE WORK MODE ✅ STEP-2
// ===============================
router.put("/users/:id/work-mode", auth, admin, async (req, res) => {
  try {
    const { defaultWorkMode } = req.body;

    if (!["OFFICE", "WFH"].includes(defaultWorkMode)) {
      return res.status(400).json({ msg: "Invalid work mode" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { defaultWorkMode },
      { new: true }
    );

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to update work mode" });
  }
});

module.exports = router;
