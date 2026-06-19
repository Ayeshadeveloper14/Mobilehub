import { localDatabase } from "../config/database.js";
import Review from "../models/Review.js";
import Product from "../models/Product.js";

export const listReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    if (process.env.MONGODB_URI) {
      const dbReviews = await Review.find({ productId });
      if (dbReviews && dbReviews.length > 0) {
        return res.json(dbReviews);
      }
    }
    const filtered = localDatabase.reviews.filter(r => r.productId === productId);
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const addReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    if (!productId || !rating || !comment) {
      return res.status(400).json({ error: "Reviews payload variables missing" });
    }

    const newReview = {
      id: "rev-" + Date.now(),
      productId,
      userName: req.user.name,
      rating: Number(rating),
      comment,
      createdAt: new Date().toISOString()
    };

    localDatabase.reviews.push(newReview);

    const prodIdx = localDatabase.products.findIndex(p => p.id === productId);
    if (prodIdx !== -1) {
      const reviewsArr = localDatabase.reviews.filter(r => r.productId === productId);
      const avg = reviewsArr.reduce((sum, r) => sum + r.rating, 0) / reviewsArr.length;
      localDatabase.products[prodIdx].rating = Number(avg.toFixed(1));
      localDatabase.products[prodIdx].reviewsCount = reviewsArr.length;
    }

    if (process.env.MONGODB_URI) {
      const dbReview = await Review.create({
        productId,
        userName: req.user.name,
        rating: Number(rating),
        comment
      });

      const dbReviews = await Review.find({ productId });
      if (dbReviews && dbReviews.length > 0) {
        const avg = dbReviews.reduce((sum, r) => sum + r.rating, 0) / dbReviews.length;
        await Product.findByIdAndUpdate(productId, {
          rating: Number(avg.toFixed(1)),
          reviewsCount: dbReviews.length
        });
      }

      return res.status(201).json({
        ...newReview,
        id: dbReview._id.toString()
      });
    }

    res.status(201).json(newReview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export default {
  listReviews,
  addReview
};
