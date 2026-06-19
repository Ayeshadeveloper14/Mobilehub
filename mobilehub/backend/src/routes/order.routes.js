import { Router } from "express";
import { listOrders, addOrder, changeStatus, getAnalytics } from "../controllers/order.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";
import { validateOrder } from "../validators/order.validator.js";
import { localDatabase } from "../config/database.js";

const router = Router();

router.get("/orders", requireAuth, listOrders);
router.post("/orders", requireAuth, validateOrder, addOrder);
router.put("/orders/:id/status", requireAuth, requireAdmin, changeStatus);
router.get("/admin/analytics", requireAuth, requireAdmin, getAnalytics);

// Coupon verification route for shopping checkouts
router.post("/coupons/verify", (req, res) => {
  const { code, amount } = req.body;
  if (!code) {
    return res.status(400).json({ error: "Coupon verification code is required" });
  }

  const found = localDatabase.coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.active);
  if (!found) {
    return res.status(400).json({ error: "Active coupon code not found or invalid" });
  }

  if (amount && amount < found.minPurchase) {
    return res.status(400).json({ error: `Coupon requires minimum purchase amount of $${found.minPurchase}` });
  }

  res.json(found);
});

export default router;
