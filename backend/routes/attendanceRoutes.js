const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/roleMiddleware");

const {
  checkIn,
  checkOut,
  getAllAttendance,
  myAttendance,
  myMonthlyAttendance,
  adminMonthlyAttendance,
  adminEmployeeMonthlyAttendance, // 🆕 single employee detail
} = require("../controllers/attendanceController");

/* ================= EMPLOYEE ROUTES ================= */

// Check-in
router.post("/checkin", auth, checkIn);

// Check-out
router.post("/checkout", auth, checkOut);

// My all attendance (history)
router.get("/my", auth, myAttendance);

// My monthly attendance
// /attendance/my/monthly?month=1&year=2026
router.get("/my/monthly", auth, myMonthlyAttendance);

/* ================= ADMIN ROUTES ================= */

// All attendance (today / history)
router.get("/all", auth, admin, getAllAttendance);

// Monthly attendance of ALL employees
// /attendance/admin/monthly?month=1&year=2026
router.get("/admin/monthly", auth, admin, adminMonthlyAttendance);

// 🆕 Single employee monthly attendance (Admin drill-down)
// /attendance/admin/employee/:id?month=1&year=2026
router.get(
  "/admin/employee/:id",
  auth,
  admin,
  adminEmployeeMonthlyAttendance
);

module.exports = router;
