// const cron = require("node-cron");
// const Attendance = require("../models/Attendance");
// const User = require("../models/User");
// const Holiday = require("../models/Holiday");

// // 🔒 Constant (best practice)
// const WORK_MODE = {
//   OFFICE: "OFFICE",
// };

// cron.schedule("5 18 * * *", async () => {
//   try {
//     const start = new Date();
//     start.setHours(0, 0, 0, 0);

//     const end = new Date();
//     end.setHours(23, 59, 59, 999);

//     const isSunday = new Date().getDay() === 0;

//     const holiday = await Holiday.findOne({
//       date: { $gte: start, $lte: end },
//     });

//     const users = await User.find({});

//     for (const user of users) {
//       const exists = await Attendance.findOne({
//         user: user._id,
//         date: { $gte: start, $lte: end },
//       });

//       // ✅ Sunday / Holiday → Auto Present
//       if (isSunday || holiday) {
//         if (!exists) {
//           await Attendance.create({
//             user: user._id,
//             date: start,
//             status: "Present",
//             reason: isSunday ? "Weekend" : "Holiday",
//             workMode: WORK_MODE.OFFICE,
//           });
//         }
//         continue;
//       }

//       // 🔴 Working Day → Absent if no check-in
//       if (!exists) {
//         await Attendance.create({
//           user: user._id,
//           date: start,
//           status: "Absent",
//           reason: "Absent",
//           workMode: WORK_MODE.OFFICE,
//         });
//       }
//     }

//     console.log("✅ Attendance cron executed");
//   } catch (error) {
//     console.error("❌ Attendance cron error:", error.message);
//   }
// });
const cron = require("node-cron");
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const Holiday = require("../models/Holiday");

const WORK_MODE = {
  OFFICE: "OFFICE",
};

cron.schedule("5 18 * * *", async () => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    // ✅ FIXED
    const isSunday = start.getDay() === 0;

    const holiday = await Holiday.findOne({
      date: { $gte: start, $lte: end },
    });

    console.log("CRON RUN", new Date());
    console.log("IS SUNDAY:", isSunday);
    console.log("HOLIDAY:", holiday ? "YES" : "NO");

    const users = await User.find({});

    for (const user of users) {
      const exists = await Attendance.findOne({
        user: user._id,
        date: { $gte: start, $lte: end },
      });

      if (exists) continue;

      if (isSunday || holiday) {
        await Attendance.create({
          user: user._id,
          date: start,
          status: "Present",
          reason: isSunday ? "Weekend" : "Holiday",
          workMode: WORK_MODE.OFFICE,
        });
      } else {
        await Attendance.create({
          user: user._id,
          date: start,
          status: "Absent",
          reason: "Absent",
          workMode: WORK_MODE.OFFICE,
        });
      }
    }

    console.log("✅ Attendance cron executed");
  } catch (error) {
    console.error("❌ Attendance cron error:", error);
  }
});
