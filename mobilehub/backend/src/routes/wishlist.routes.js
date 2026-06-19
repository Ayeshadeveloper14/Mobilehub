import { Router } from "express";
import { getWishlist, toggleWishlist  } from "../controllers/wishlist.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/wishlist", requireAuth, getWishlist);
router.post("/wishlist/toggle", requireAuth, toggleWishlist);

export default router;
