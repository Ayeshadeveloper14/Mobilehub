export const getCart = async (req, res) => {
  res.json({ success: true, items: [] });
};

export const updateCart = async (req, res) => {
  res.json({ success: true, message: "Updated cart successfully" });
};

export default {
  getCart,
  updateCart
};
