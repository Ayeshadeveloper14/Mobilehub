export const getWishlist = async (req, res) => {
  res.json({ success: true, items: [] });
};

export const toggleWishlist = async (req, res) => {
  res.json({ success: true, message: "Toggled item in wishlist" });
};

export default {
  getWishlist,
  toggleWishlist
};
