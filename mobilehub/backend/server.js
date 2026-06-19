import express from "express";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import connectDB from "./src/config/database.js";
import { authMiddleware } from "./src/middleware/auth.middleware.js";
import errorHandler from "./src/middleware/error.middleware.js";

// Routes imports
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import productRoutes from "./src/routes/product.routes.js";
import categoryRoutes from "./src/routes/category.routes.js";
import brandRoutes from "./src/routes/brand.routes.js";
import orderRoutes from "./src/routes/order.routes.js";
import reviewRoutes from "./src/routes/review.routes.js";
import wishlistRoutes from "./src/routes/wishlist.routes.js";
import cartRoutes from "./src/routes/cart.routes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Connect Database Hub (Resilient Cloud/Handshake falls back automatically)
connectDB();

// Global Middlewares
app.use(express.json());

// CORS security support for client connections
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(authMiddleware);

// API Routes mountings
app.use("/api/auth", authRoutes);
app.use("/api", userRoutes);
app.use("/api", productRoutes);
app.use("/api", categoryRoutes);
app.use("/api", brandRoutes);
app.use("/api", orderRoutes);
app.use("/api", reviewRoutes);
app.use("/api", wishlistRoutes);
app.use("/api", cartRoutes);

// Error Middleware
app.use(errorHandler);

// Production Static Client Asset Route Delivery or Vite Dev Middleware
const clientBuildDirectory = path.join(__dirname, "../frontend/dist");
const useVite = process.env.NODE_ENV !== "production" && !fs.existsSync(clientBuildDirectory);

if (useVite) {
  console.log("Vite development mode middleware loading dynamically...");
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    root: path.resolve(__dirname, "../frontend"),
    server: { middlewareMode: true },
    appType: "spa"
  });
  app.use(vite.middlewares);
} else {
  console.log(`Configuring Client Static Root: ${clientBuildDirectory}`);
  app.use(express.static(clientBuildDirectory));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientBuildDirectory, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`\n======================================================`);
  console.log(` MobileHub Backend running on port ${PORT}`);
  console.log(` Access link: http://0.0.0.0:${PORT}`);
  console.log(`======================================================\n`);
});
