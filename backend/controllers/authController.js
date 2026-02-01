const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* ================= AUTO SEED ADMIN + EMPLOYEE (ONE TIME) ================= */
(async () => {
  try {
    const adminExists = await User.findOne({ email: "admin@gmail.com" });
    if (!adminExists) {
      await User.create({
        name: "Admin",
        email: "admin@gmail.com",
        password: await bcrypt.hash("admin@1234", 10),
        role: "admin",
        defaultWorkMode: "OFFICE", // ✅
      });
      console.log("✅ Admin user created");
    }

    const empExists = await User.findOne({ email: "faishal@gmail.com" });
    if (!empExists) {
      await User.create({
        name: "Faishal Raza",
        email: "faishal@gmail.com",
        password: await bcrypt.hash("faishal@1234", 10),
        role: "employee",
        defaultWorkMode: "OFFICE", // ✅
      });
      console.log("✅ Employee user created");
    }
  } catch (err) {
    console.error("SEED ERROR:", err);
  }
})();

/* ================= LOGIN ================= */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ msg: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ msg: "Wrong password" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      role: user.role,
      name: user.name,
      defaultWorkMode: user.defaultWorkMode, // ✅ useful for frontend
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.status(500).json({ msg: "Login failed" });
  }
};

/* ================= GET LOGGED IN USER ================= */
exports.me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "name email role defaultWorkMode"
    );

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("ME ERROR:", err);
    res.status(500).json({ msg: "Profile fetch failed" });
  }
};

/* ================= CREATE EMPLOYEE ================= */
exports.createEmployee = async (req, res) => {
  try {
    const { name, email, password, defaultWorkMode } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ msg: "Employee already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const employee = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "employee",
      defaultWorkMode: defaultWorkMode || "OFFICE", // ✅ WFH / WFO
    });

    res.status(201).json({
      msg: "Employee created successfully",
      employee,
    });
  } catch (err) {
    console.error("CREATE EMPLOYEE ERROR:", err);
    res.status(500).json({ msg: "Employee creation failed" });
  }
};

/* ================= GET EMPLOYEES (ADMIN) ================= */
exports.getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: "employee" }).select(
      "-password"
    );
    res.json(employees);
  } catch (err) {
    console.error("GET EMPLOYEES ERROR:", err);
    res.status(500).json({ msg: "Failed to fetch employees" });
  }
};
