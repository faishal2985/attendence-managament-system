const Attendance = require("../models/Attendance");
const User = require("../models/User");
const WfhRequest = require("../models/WfhRequest");
const Holiday = require("../models/Holiday");


const isSunday = (date) => date.getDay() === 0;

const isHoliday = async (date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  const holiday = await Holiday.findOne({
    date: { $gte: start, $lte: end },
  });

  return !!holiday;
};

/* ================= HELPER: DAY RANGE ================= */
const getDayRange = (dateStr = null) => {
  const date = dateStr ? new Date(dateStr) : new Date();

  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

/* ================= OFFICE LOCATION (CURRENT) ================= */
const OFFICE_LOCATION = {
  lat: 28.629522,
  lng: 77.376294,
};

/* ================= LOCATION CHECK (200 METERS) ================= */
const isInsideOffice = (lat, lng) => {
  const R = 6371; // km

  const dLat = ((lat - OFFICE_LOCATION.lat) * Math.PI) / 180;
  const dLng = ((lng - OFFICE_LOCATION.lng) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((OFFICE_LOCATION.lat * Math.PI) / 180) *
      Math.cos((lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = R * c;

  console.log("OFFICE DISTANCE (meters):", Math.round(distanceKm * 1000));

  return distanceKm <= 0.2; // ✅ 200 meters
};

/* ================= WORK MODE DECIDER ================= */
const getTodayWorkMode = async (userId, date) => {
  const wfh = await WfhRequest.findOne({
    user: userId,
    date,
    status: "Approved",
  });

  if (wfh) return { mode: "WFH", override: true };

  const user = await User.findById(userId);
  return { mode: user.defaultWorkMode || "OFFICE", override: false };
};

/* ================= EMPLOYEE CHECK-IN ================= */
exports.checkIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const { lat, lng } = req.body || {};

    /* ⏰ Time restriction */
    const hour = now.getHours();
    if (hour < 9 || hour >= 18) {
      return res
        .status(400)
        .json({ msg: "Check-in allowed only between 9 AM to 6 PM" });
    }

    const { start, end } = getDayRange();
    const { mode, override } = await getTodayWorkMode(userId, start);

    /* 📍 OFFICE VALIDATION */
  if (mode === "OFFICE") {
  if (lat == null || lng == null) {
    return res.status(400).json({
      msg: "Location not received from device",
    });
  }

  if (!isInsideOffice(lat, lng)) {
    return res.status(400).json({
      msg: "You are outside office location (200m range)",
    });
  }
}


    let attendance = await Attendance.findOne({
      user: userId,
      date: { $gte: start, $lte: end },
    });

    /* 🚫 Leave / Holiday / Weekend */
    if (
      attendance &&
      ["Leave", "Holiday", "Weekend"].includes(attendance.reason)
    ) {
      return res
        .status(400)
        .json({ msg: `Check-in not allowed (${attendance.reason})` });
    }

    /* 🔒 Double check-in protection */
    if (attendance && attendance.checkIn) {
      return res.status(400).json({ msg: "Already checked in today" });
    }

    if (!attendance) {
      attendance = new Attendance({
        user: userId,
        date: now,
      });
    }

    attendance.checkIn = now;
    attendance.status = "Present";
    attendance.reason = null;
    attendance.workMode = mode;
    attendance.isOverride = override;
    attendance.location = mode === "OFFICE" ? { lat, lng } : null;
    attendance.deviceInfo = req.headers["user-agent"];

    await attendance.save();

    res.json({ msg: `Check-in successful (${mode})` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Check-in failed" });
  }
};

/* ================= EMPLOYEE CHECK-OUT ================= */
exports.checkOut = async (req, res) => {
  try {
    const userId = req.user.id;
    const { start, end } = getDayRange();

    const attendance = await Attendance.findOne({
      user: userId,
      date: { $gte: start, $lte: end },
    });

    if (!attendance || !attendance.checkIn) {
      return res.status(400).json({ msg: "No check-in found today" });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ msg: "Already checked out today" });
    }

    attendance.checkOut = new Date();
    await attendance.save();

    res.json({ msg: "Check-out successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Check-out failed" });
  }
};

/* ================= ADMIN: ALL ATTENDANCE ================= */
exports.getAllAttendance = async (req, res) => {
  try {
    const { date } = req.query;
    let filter = {};

    if (date) {
      const { start, end } = getDayRange(date);
      filter.date = { $gte: start, $lte: end };
    }

    const data = await Attendance.find(filter)
      .populate("user", "name email role")
      .sort({ date: -1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({ msg: "Attendance fetch failed" });
  }
};

/* ================= EMPLOYEE: MY ATTENDANCE ================= */
exports.myAttendance = async (req, res) => {
  try {
    const data = await Attendance.find({ user: req.user.id }).sort({
      date: -1,
    });
    res.json(data);
  } catch {
    res.status(500).json({ msg: "My attendance fetch failed" });
  }
};

/* ================= EMPLOYEE: MONTHLY ================= */
exports.myMonthlyAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;
    const userId = req.user.id;

    if (!month || !year) {
      return res.status(400).json({ msg: "Month & Year required" });
    }

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const totalDaysInMonth = end.getDate(); // ✅ 30 / 31

    const records = await Attendance.find({
      user: userId,
      date: { $gte: start, $lte: end },
    });

    let presentDays = 0;
    let leaveDays = 0;

    records.forEach(r => {
      if (r.reason === "Leave") {
        leaveDays++;
      } else if (r.status === "Present") {
        presentDays++;
      }
    });

    // ✅ Sunday bhi PRESENT maana jaega
    const attendancePercent = (
      (presentDays / totalDaysInMonth) * 100
    ).toFixed(2);

    res.json({
      summary: {
        presentDays,
        leaveDays,
        totalDays: totalDaysInMonth,
        attendancePercent,
      },
      records,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Monthly attendance failed" });
  }
};


/* ================= ADMIN: MONTHLY ALL USERS ================= */
exports.adminMonthlyAttendance = async (req, res) => {
  try {
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({ msg: "Month & Year required" });
    }

    const start = new Date(year, month - 1, 1);
    start.setHours(0, 0, 0, 0);

    const end = new Date(year, month, 0);
    end.setHours(23, 59, 59, 999);

    const totalDays = new Date(year, month, 0).getDate(); // ✅ 30 / 31

    const records = await Attendance.find({
      date: { $gte: start, $lte: end },
    }).populate("user", "name email");

    const report = {};

    records.forEach(r => {
      const id = r.user._id.toString();

      if (!report[id]) {
        report[id] = {
          user: r.user,
          presentDays: 0,
          leaveDays: 0,
        };
      }

      if (r.status === "Present") report[id].presentDays++;
      if (r.reason === "Leave") report[id].leaveDays++;
    });

    // ✅ attendance % calculation
    Object.values(report).forEach(r => {
      r.attendancePercent =
        totalDays === 0
          ? 0
          : ((r.presentDays / totalDays) * 100).toFixed(2);
    });

    res.json({ report: Object.values(report) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Admin monthly report failed" });
  }
};


/* ================= ADMIN: SINGLE EMPLOYEE MONTHLY ================= */
exports.adminEmployeeMonthlyAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({ msg: "Month & Year required" });
    }

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const data = await Attendance.find({
      user: id,
      date: { $gte: start, $lte: end },
    })
      .populate("user", "name email role")
      .sort({ date: 1 });

    res.json(data);
  } catch {
    res.status(500).json({ msg: "Employee monthly fetch failed" });
  }
};
