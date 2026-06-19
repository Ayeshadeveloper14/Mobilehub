import { Router } from "express";
import { addAddress, deleteAddress } from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Routes supporting address management formats
router.post("/auth/addresses", requireAuth, addAddress);
router.post("/addresses", requireAuth, addAddress);
router.delete("/addresses/:id", requireAuth, deleteAddress);

export default router;
