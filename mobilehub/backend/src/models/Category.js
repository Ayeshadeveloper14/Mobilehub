import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  icon: { type: String, default: "Smartphone" },
  description: { type: String }
}, { timestamps: true });

const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
export default Category;
