import mongoose from "mongoose";

const ProductSpecsSchema = new mongoose.Schema({
  processor: { type: String, required: true },
  screen: { type: String, required: true },
  battery: { type: String, required: true },
  camera: { type: String, required: true },
  ram: { type: String, required: true },
  storageOptions: [{ type: String }],
  colors: [{ type: String }]
}, { _id: false });

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  brandId: { type: String, required: true },
  brandName: { type: String, required: true },
  categoryId: { type: String, required: true },
  categoryName: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  images: [{ type: String }],
  stock: { type: Number, required: true, default: 0 },
  rating: { type: Number, default: 5.0 },
  reviewsCount: { type: Number, default: 0 },
  specs: { type: ProductSpecsSchema, required: true },
  featured: { type: Boolean, default: false },
  topSelling: { type: Boolean, default: false },
  newArrival: { type: Boolean, default: true }
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
export default Product;
