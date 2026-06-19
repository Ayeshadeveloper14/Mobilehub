import jwt from "jsonwebtoken";

export const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET || "mobilehub-super-secret-signature-key-2026";
  return jwt.sign({ userId }, secret, {
    expiresIn: "30d"
  });
};

export default generateToken;
