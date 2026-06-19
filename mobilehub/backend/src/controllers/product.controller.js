import { 
  getProducts, 
  getProductById, 
  getSearchSuggestions, 
  createProduct, 
  updateProduct, 
  deleteProduct 
} from "../services/product.service.js";

export const listProducts = async (req, res, next) => {
  try {
    const products = await getProducts(req.query);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSingleProduct = async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Smartphone product not found" });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSuggestions = async (req, res, next) => {
  try {
    const q = req.query.q || "";
    const suggestions = await getSearchSuggestions(q);
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addProduct = async (req, res, next) => {
  try {
    const product = await createProduct(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const editProduct = async (req, res, next) => {
  try {
    const product = await updateProduct(req.params.id, req.body);
    res.json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const removeProduct = async (req, res, next) => {
  try {
    await deleteProduct(req.params.id);
    res.json({ success: true, message: "Smartphone item deleted successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export default {
  listProducts,
  getSingleProduct,
  getSuggestions,
  addProduct,
  editProduct,
  removeProduct
};
