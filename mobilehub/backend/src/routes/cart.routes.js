import { Router } from "express";
import { getCart, updateCart } from "../controllers/cart.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/cart", requireAuth, getCart);
router.post("/cart", requireAuth, updateCart);

export default router;
