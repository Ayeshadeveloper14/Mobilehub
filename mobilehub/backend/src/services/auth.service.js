import User from "../models/User.js";
import { localDatabase } from "../config/database.js";

export const registerUser = async (name, email, password) => {
  const normalizedEmail = email.toLowerCase().trim();
  const existsInMemory = localDatabase.users.find(u => u.email.toLowerCase() === normalizedEmail);

  if (existsInMemory) {
    throw new Error("Email address is already registered in our system");
  }

  if (process.env.MONGODB_URI) {
    const existsInDb = await User.findOne({ email: normalizedEmail });
    if (existsInDb) {
      throw new Error("Email address is already registered in our system");
    }
  }

  const newUserInMemory = {
    id: "usr-" + Date.now(),
    name,
    email: normalizedEmail,
    passwordHash: password, 
    role: "user",
    avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 1000)}?q=80&w=200&auto=format&fit=crop`,
    createdAt: new Date().toISOString(),
    addresses: []
  };

  localDatabase.users.push(newUserInMemory);

  let dbUser = null;
  if (process.env.MONGODB_URI) {
    dbUser = await User.create({
      name,
      email: normalizedEmail,
      passwordHash: password,
      role: "user",
      avatar: newUserInMemory.avatar,
      addresses: []
    });
  }

  const userId = dbUser ? dbUser._id.toString() : newUserInMemory.id;
  const token = `simulated-jwt-${userId}`;

  return {
    token,
    user: dbUser ? {
      id: dbUser._id.toString(),
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
      avatar: dbUser.avatar,
      addresses: dbUser.addresses
    } : newUserInMemory
  };
};

export const loginUser = async (email, password) => {
  const normalizedEmail = email.toLowerCase().trim();
  let searchEmail = normalizedEmail;
  if (normalizedEmail === "admin@mh.com") {
    searchEmail = "admin@mobilehub.com";
  } else if (normalizedEmail === "customer@mh.com") {
    searchEmail = "customer@mobilehub.com";
  }

  let found = localDatabase.users.find(u => u.email.toLowerCase() === searchEmail);

  if (process.env.MONGODB_URI) {
    const dbUser = await User.findOne({ email: searchEmail });
    if (dbUser) {
      found = {
        id: dbUser._id.toString(),
        name: dbUser.name,
        email: dbUser.email,
        passwordHash: dbUser.passwordHash,
        role: dbUser.role,
        avatar: dbUser.avatar,
        addresses: dbUser.addresses
      };
    }
  }

  if (!found || found.passwordHash !== password) {
    throw new Error("Invalid email credentials or incorrect password combination");
  }

  const token = `simulated-jwt-${found.id}`;
  return {
    token,
    user: {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
      avatar: found.avatar,
      addresses: found.addresses
    }
  };
};

export const getUserById = async (userId) => {
  let found = localDatabase.users.find(u => u.id === userId);

  if (process.env.MONGODB_URI && userId.match(/^[0-9a-fA-F]{24}$/)) {
    const dbUser = await User.findById(userId);
    if (dbUser) {
      found = {
        id: dbUser._id.toString(),
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
        avatar: dbUser.avatar,
        addresses: dbUser.addresses
      };
    }
  }
  return found;
};

export default {
  registerUser,
  loginUser,
  getUserById
};
