import { Router } from "express";
import { listCategories } from "../controllers/category.controller.js";

const router = Router();

router.get("/categories", listCategories);

export default router;
