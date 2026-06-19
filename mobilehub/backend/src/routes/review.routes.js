import { Router } from "express";
import { listReviews, addReview } from "../controllers/review.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/reviews/:productId", listReviews);
router.post("/reviews", requireAuth, addReview);

export default router;
