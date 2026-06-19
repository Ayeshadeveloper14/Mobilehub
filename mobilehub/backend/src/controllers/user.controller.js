import { localDatabase } from "../config/database.js";
import User from "../models/User.js";

export const addAddress = async (req, res) => {
  try {
    const { title, phone, street, city, state, zip, country } = req.body;
    if (!phone || !street || !city) {
      return res.status(400).json({ error: "All physical shipping variables are required" });
    }

    const newAddress = {
      id: "addr-" + Date.now(),
      title: title || "Home/Office",
      phone,
      street,
      city,
      state: state || "",
      zip: zip || "",
      country: country || "United States"
    };

    const userIdx = localDatabase.users.findIndex(u => u.id === req.user.id);
    if (userIdx !== -1) {
      localDatabase.users[userIdx].addresses.push(newAddress);
      
      if (process.env.MONGODB_URI && req.user.id.match(/^[0-9a-fA-F]{24}$/)) {
        await User.findByIdAndUpdate(req.user.id, {
          $push: { addresses: newAddress }
        });
      }

      const updated = localDatabase.users[userIdx];
      
      // If the route specifically wants the response with just { addresses: [...] }
      if (req.path.includes("/auth/addresses")) {
        return res.status(201).json({ addresses: updated.addresses });
      }

      return res.status(201).json({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        avatar: updated.avatar,
        addresses: updated.addresses
      });
    }
    res.status(404).json({ error: "User not found" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteAddress = async (req, res) => {
  try {
    const addressId = req.params.id;
    const userIdx = localDatabase.users.findIndex(u => u.id === req.user.id);
    if (userIdx !== -1) {
      localDatabase.users[userIdx].addresses = localDatabase.users[userIdx].addresses.filter(addr => addr.id !== addressId);

      if (process.env.MONGODB_URI && req.user.id.match(/^[0-9a-fA-F]{24}$/)) {
        await User.findByIdAndUpdate(req.user.id, {
          $pull: { addresses: { id: addressId } }
        });
      }

      const updated = localDatabase.users[userIdx];
      return res.json({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        avatar: updated.avatar,
        addresses: updated.addresses
      });
    }
    res.status(404).json({ error: "User not found" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default {
  addAddress,
  deleteAddress
};
