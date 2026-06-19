import mongoose from "mongoose";

const BrandSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  logo: { type: String, default: "Smartphone" },
  count: { type: Number, default: 0 },
  description: { type: String }
}, { timestamps: true });

const Brand = mongoose.models.Brand || mongoose.model("Brand", BrandSchema);
export default Brand;
