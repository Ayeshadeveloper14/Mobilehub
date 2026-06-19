import { Router } from "express";
import { 
  listProducts, 
  getSingleProduct, 
  getSuggestions, 
  addProduct, 
  editProduct, 
  removeProduct 
} from "../controllers/product.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";
import { validateProduct } from "../validators/product.validator.js";
import { localDatabase } from "../config/database.js";

const router = Router();

router.get("/products", listProducts);
router.get("/products/:id", getSingleProduct);
router.get("/search-suggestions", getSuggestions);

// Articles (Blog) routes
router.get("/articles", (req, res) => {
  res.json(localDatabase.articles);
});

router.get("/articles/:slug", (req, res) => {
  const found = localDatabase.articles.find(a => a.slug === req.params.slug);
  if (!found) {
    return res.status(404).json({ error: "Article mapping pointer not found" });
  }
  res.json(found);
});

router.post("/products", requireAuth, requireAdmin, validateProduct, addProduct);
router.put("/products/:id", requireAuth, requireAdmin, editProduct);
router.delete("/products/:id", requireAuth, requireAdmin, removeProduct);

export default router;
