// roleMiddleware.js
module.exports = function (req, res, next) {
  // authMiddleware se req.user aata hai
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ msg: "Admin access only" });
  }
  next();
};

