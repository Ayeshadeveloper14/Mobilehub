export const validateProduct = (req, res, next) => {
  const { name, brandId, categoryId, price, stock, specs } = req.body;
  if (!name || !brandId || !categoryId || !price || stock === undefined || !specs) {
    return res.status(400).json({ error: "Incomplete smartphone parameters payload" });
  }
  next();
};

export default validateProduct;
