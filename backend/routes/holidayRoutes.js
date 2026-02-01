const router = require("express").Router();
const auth = require("../middleware/authMiddleware"); // JWT verify
const role = require("../middleware/roleMiddleware"); // admin check
const upload = require("../middleware/upload");

const {
  addHoliday,
  bulkUploadHolidays,
  getHolidays,
  deleteHoliday,
} = require("../controllers/holidayController");

// 🔐 ADMIN ONLY: add single holiday
router.post("/add", auth, role, addHoliday);

// 🔐 ADMIN ONLY: bulk upload CSV
router.post(
  "/bulk-upload",
  auth,
  role,
  upload.single("file"),
  bulkUploadHolidays
);

// 👀 Any logged-in user can view holidays
router.get("/", auth, getHolidays);

// 🔐 ADMIN ONLY: delete holiday
router.delete("/:id", auth, role, deleteHoliday);

module.exports = router;
