import { localDatabase } from "../config/database.js";
import Brand from "../models/Brand.js";

export const listBrands = async (req, res) => {
  try {
    if (process.env.MONGODB_URI) {
      const dbBrands = await Brand.find({});
      if (dbBrands && dbBrands.length > 0) {
        return res.json(dbBrands);
      }
    }
    res.json(localDatabase.brands);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default {
  listBrands
};
