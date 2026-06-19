import jwt from "jsonwebtoken";
import { getUserById } from "../services/auth.service.js";

export const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.split(" ")[1];
  if (token.startsWith("simulated-jwt-")) {
    const userId = token.replace("simulated-jwt-", "");
    const foundUser = await getUserById(userId);
    if (foundUser) {
      req.user = foundUser;
    }
  } else {
    try {
      const JWT_SECRET = process.env.JWT_SECRET || "mobilehub-super-secret-signature-key-2026";
      const decodedPayload = jwt.verify(token, JWT_SECRET);
      const foundUser = await getUserById(decodedPayload.userId);
      if (foundUser) {
        req.user = foundUser;
      }
    } catch (err) {
      // Token expired or invalid
    }
  }
  next();
};

export const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: "Access token validation failed. Authenticate first." });
  }
  next();
};

export default {
  authMiddleware,
  requireAuth
};
