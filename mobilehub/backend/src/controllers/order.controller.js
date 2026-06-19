import { getOrders, createOrder, updateOrderStatus } from "../services/order.service.js";
import { localDatabase } from "../config/database.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import User from "../models/User.js";

export const listOrders = async (req, res) => {
  try {
    const orders = await getOrders(req.user.id, req.user.role);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addOrder = async (req, res) => {
  try {
    const order = await createOrder(req.user.id, req.body);
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const changeStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: "Missing status state change variable" });
    }
    const order = await updateOrderStatus(req.params.id, status);
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const getAnalytics = async (req, res) => {
  try {
    // Standard analytic calculations
    let ordersList = [...localDatabase.orders];
    let productsList = [...localDatabase.products];
    let usersList = [...localDatabase.users];

    if (process.env.MONGODB_URI) {
      const dbOrders = await Order.find({});
      if (dbOrders && dbOrders.length > 0) {
        ordersList = dbOrders;
      }
      const dbProducts = await Product.find({});
      if (dbProducts && dbProducts.length > 0) {
        productsList = dbProducts;
      }
      const dbUsers = await User.find({});
      if (dbUsers && dbUsers.length > 0) {
        usersList = dbUsers;
      }
    }

    const totalSalesVal = ordersList
      .filter(o => o.status !== "Cancelled")
      .reduce((sum, o) => sum + o.total, 0);

    const pendingCount = ordersList.filter(o => o.status === "Pending" || o.status === "Confirmed").length;
    const dispatchCount = ordersList.filter(o => o.status === "In Transit").length;

    const categorySalesMap = {};
    ordersList.forEach(o => {
      o.items.forEach(itm => {
        const p = productsList.find(prod => String(prod.id || prod._id || "") === String(itm.productId));
        if (p) {
          const catName = p.categoryName || "Flagships";
          categorySalesMap[catName] = (categorySalesMap[catName] || 0) + (itm.quantity * itm.price);
        }
      });
    });

    const categoryBreakdown = Object.keys(categorySalesMap).map(name => ({
      name,
      value: categorySalesMap[name]
    }));

    res.json({
      revenue: totalSalesVal,
      totalSales: totalSalesVal,
      ordersCount: ordersList.length,
      totalOrdersCount: ordersList.length,
      usersCount: usersList.length,
      productsCount: productsList.length,
      smartphonesCount: productsList.length,
      pendingDeliveries: pendingCount,
      activeDispatches: dispatchCount,
      categoryBreakdown,
      recentOrders: ordersList.slice(-5).reverse()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default {
  listOrders,
  addOrder,
  changeStatus,
  getAnalytics
};
