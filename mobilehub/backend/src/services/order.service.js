import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { localDatabase } from "../config/database.js";

export const getOrders = async (userId, role) => {
  if (process.env.MONGODB_URI) {
    const query = role === "admin" ? {} : { userId };
    const dbOrders = await Order.find(query).sort({ createdAt: -1 });
    if (dbOrders && dbOrders.length > 0) {
      return dbOrders.map(o => ({
        id: o._id.toString(),
        userId: o.userId,
        items: o.items,
        shippingAddress: o.shippingAddress,
        paymentMethod: o.paymentMethod,
        status: o.status,
        total: o.total,
        discount: o.discount,
        createdAt: o.createdAt
      }));
    }
  }

  if (role === "admin") {
    return localDatabase.orders;
  }
  return localDatabase.orders.filter(o => o.userId === userId);
};

export const createOrder = async (userId, orderData) => {
  const { items, shippingAddress, paymentMethod, total, discount } = orderData;
  if (!items || items.length === 0 || !shippingAddress || !paymentMethod) {
    throw new Error("Incomplete order attributes checkout bundle");
  }

  for (const item of items) {
    let prod = localDatabase.products.find(p => p.id === item.productId);
    if (process.env.MONGODB_URI && item.productId.match(/^[0-9a-fA-F]{24}$/)) {
      prod = await Product.findById(item.productId);
    }
    if (!prod) {
      throw new Error(`Phone item with ID ${item.productId} database mapped failure`);
    }
    if (prod.stock < item.quantity) {
      throw new Error(`Not enough stock available for ${prod.name || prod.title}. Only ${prod.stock} units remaining.`);
    }
  }

  for (const item of items) {
    const memProdObj = localDatabase.products.find(p => p.id === item.productId);
    if (memProdObj) {
      memProdObj.stock = Math.max(0, memProdObj.stock - item.quantity);
    }
    if (process.env.MONGODB_URI && item.productId.match(/^[0-9a-fA-F]{24}$/)) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      });
    }
  }

  const generatedId = "HUB-" + (Math.floor(100000 + Math.random() * 900000));
  const newOrderInMemory = {
    id: generatedId,
    userId,
    items,
    shippingAddress,
    paymentMethod,
    status: "Confirmed",
    total: Number(total),
    discount: discount ? Number(discount) : 0,
    createdAt: new Date().toISOString()
  };

  localDatabase.orders.push(newOrderInMemory);

  if (process.env.MONGODB_URI) {
    const dbOrder = await Order.create({
      userId,
      items,
      shippingAddress,
      paymentMethod,
      status: "Confirmed",
      total: Number(total),
      discount: discount ? Number(discount) : 0
    });
    return {
      ...newOrderInMemory,
      id: dbOrder._id.toString()
    };
  }

  return newOrderInMemory;
};

export const updateOrderStatus = async (id, status) => {
  const oIdx = localDatabase.orders.findIndex(o => o.id === id);
  if (oIdx !== -1) {
    localDatabase.orders[oIdx].status = status;
  }

  if (process.env.MONGODB_URI && id.match(/^[0-9a-fA-F]{24}$/)) {
    const dbOrder = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (dbOrder) {
      return {
        id: dbOrder._id.toString(),
        userId: dbOrder.userId,
        items: dbOrder.items,
        shippingAddress: dbOrder.shippingAddress,
        paymentMethod: dbOrder.paymentMethod,
        status: dbOrder.status,
        total: dbOrder.total,
        discount: dbOrder.discount,
        createdAt: dbOrder.createdAt
      };
    }
  }

  if (oIdx !== -1) {
    return localDatabase.orders[oIdx];
  }

  throw new Error("Order referencing index not found");
};

export default {
  getOrders,
  createOrder,
  updateOrderStatus
};
