import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema({
  productId: { type: String, required: true },
  name: { type: String, required: true },
  image: { type: String },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true },
  selectedColor: { type: String }
}, { _id: false });

const OrderShippingAddressSchema = new mongoose.Schema({
  title: { type: String },
  phone: { type: String, required: true },
  street: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String },
  zip: { type: String },
  country: { type: String }
}, { _id: false });

const OrderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: [OrderItemSchema],
  shippingAddress: { type: OrderShippingAddressSchema, required: true },
  paymentMethod: { type: String, required: true },
  status: { type: String, default: "Confirmed" },
  total: { type: Number, required: true },
  discount: { type: Number, default: 0 }
}, { timestamps: true });

const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);
export default Order;
