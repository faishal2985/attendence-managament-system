const Holiday = require("../models/Holiday");
const csv = require("csv-parser");
const fs = require("fs");

/* ================= ADD SINGLE HOLIDAY ================= */
exports.addHoliday = async (req, res) => {
  try {
    const { name, date } = req.body;

    if (!name || !date) {
      return res.status(400).json({ msg: "Name & date required" });
    }

    const holiday = await Holiday.create({
      name,
      date: new Date(date),
    });

    res.json({ msg: "Holiday added", holiday });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ msg: "Holiday already exists" });
    }
    res.status(500).json({ msg: "Failed to add holiday" });
  }
};

/* ================= BULK UPLOAD (CSV) ================= */
exports.bulkUploadHolidays = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: "CSV file required" });
    }

    const holidays = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on("data", row => {
        holidays.push({
          name: row.name,
          date: new Date(row.date),
        });
      })
      .on("end", async () => {
        await Holiday.insertMany(holidays, { ordered: false });
        fs.unlinkSync(req.file.path);

        res.json({
          msg: "Bulk holidays uploaded",
          count: holidays.length,
        });
      });
  } catch (err) {
    res.status(500).json({ msg: "Bulk upload failed" });
  }
};

/* ================= GET ALL HOLIDAYS ================= */
exports.getHolidays = async (req, res) => {
  const data = await Holiday.find().sort({ date: 1 });
  res.json(data);
};

/* ================= DELETE HOLIDAY ================= */
exports.deleteHoliday = async (req, res) => {
  await Holiday.findByIdAndDelete(req.params.id);
  res.json({ msg: "Holiday deleted" });
};
