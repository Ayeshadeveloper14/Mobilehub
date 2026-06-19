import { localDatabase } from "../config/database.js";
import Category from "../models/Category.js";

export const listCategories = async (req, res) => {
  try {
    if (process.env.MONGODB_URI) {
      const dbCategories = await Category.find({});
      if (dbCategories && dbCategories.length > 0) {
        return res.json(dbCategories);
      }
    }
    res.json(localDatabase.categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default {
  listCategories
};
