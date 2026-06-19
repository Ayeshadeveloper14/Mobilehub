export const validateOrder = (req, res, next) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  if (!items || items.length === 0 || !shippingAddress || !paymentMethod) {
    return res.status(400).json({ error: "Incomplete order attributes checkout bundle" });
  }
  next();
};

export default validateOrder;
