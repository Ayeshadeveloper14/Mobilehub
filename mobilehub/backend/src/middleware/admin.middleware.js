export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ error: "Concierge administrative accounts only." });
  }
  next();
};

export default requireAdmin;
