import Product from "../models/Product.js";
import { localDatabase } from "../config/database.js";

export const getProducts = async (filters = {}) => {
  const { brandId, categoryId, search, sort, priceMin, priceMax } = filters;

  if (process.env.MONGODB_URI) {
    const query = {};
    if (brandId) query.brandId = brandId;
    if (categoryId) query.categoryId = categoryId;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { brandName: { $regex: search, $options: "i" } }
      ];
    }
    if (priceMin || priceMax) {
      query.price = {};
      if (priceMin) query.price.$gte = Number(priceMin);
      if (priceMax) query.price.$lte = Number(priceMax);
    }

    let queryBuilder = Product.find(query);

    if (sort) {
      if (sort === "price-asc") queryBuilder = queryBuilder.sort({ price: 1 });
      else if (sort === "price-desc") queryBuilder = queryBuilder.sort({ price: -1 });
      else if (sort === "rating") queryBuilder = queryBuilder.sort({ rating: -1 });
      else queryBuilder = queryBuilder.sort({ createdAt: -1 });
    } else {
      queryBuilder = queryBuilder.sort({ createdAt: -1 });
    }

    const dbProducts = await queryBuilder.exec();
    if (dbProducts && dbProducts.length > 0) {
      return dbProducts.map(p => ({
        id: p._id.toString(),
        name: p.name,
        description: p.description,
        brandId: p.brandId,
        brandName: p.brandName,
        categoryId: p.categoryId,
        categoryName: p.categoryName,
        price: p.price,
        discountPrice: p.discountPrice,
        images: p.images,
        stock: p.stock,
        rating: p.rating,
        reviewsCount: p.reviewsCount,
        specs: p.specs,
        featured: p.featured,
        topSelling: p.topSelling,
        newArrival: p.newArrival,
        createdAt: p.createdAt
      }));
    }
  }

  // Fallback / In-Memory Logic
  let results = [...localDatabase.products];

  if (brandId) {
    results = results.filter(p => p.brandId === brandId);
  }
  if (categoryId) {
    results = results.filter(p => p.categoryId === categoryId);
  }
  if (search) {
    const term = String(search).toLowerCase();
    results = results.filter(p => 
      p.name.toLowerCase().includes(term) || 
      p.description.toLowerCase().includes(term) ||
      p.brandName.toLowerCase().includes(term)
    );
  }
  if (priceMin) {
    results = results.filter(p => (p.discountPrice || p.price) >= Number(priceMin));
  }
  if (priceMax) {
    results = results.filter(p => (p.discountPrice || p.price) <= Number(priceMax));
  }

  if (sort) {
    switch (sort) {
      case "price-asc":
        results.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case "price-desc":
        results.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case "rating":
        results.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
      default:
        results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }
  }

  return results;
};

export const getProductById = async (id) => {
  if (process.env.MONGODB_URI && id.match(/^[0-9a-fA-F]{24}$/)) {
    const p = await Product.findById(id);
    if (p) {
      return {
        id: p._id.toString(),
        name: p.name,
        description: p.description,
        brandId: p.brandId,
        brandName: p.brandName,
        categoryId: p.categoryId,
        categoryName: p.categoryName,
        price: p.price,
        discountPrice: p.discountPrice,
        images: p.images,
        stock: p.stock,
        rating: p.rating,
        reviewsCount: p.reviewsCount,
        specs: p.specs,
        featured: p.featured,
        topSelling: p.topSelling,
        newArrival: p.newArrival,
        createdAt: p.createdAt
      };
    }
  }

  return localDatabase.products.find(p => p.id === id);
};

export const getSearchSuggestions = async (q) => {
  const term = String(q || "").toLowerCase();
  if (!term) return [];

  const products = await getProducts();
  return products.filter(p => 
    p.name.toLowerCase().includes(term) || 
    p.brandName.toLowerCase().includes(term) ||
    p.categoryName.toLowerCase().includes(term)
  ).slice(0, 5);
};

export const createProduct = async (data) => {
  const { name, brandId, categoryId, price, stock, specs } = data;
  if (!name || !brandId || !categoryId || !price || stock === undefined || !specs) {
    throw new Error("Incomplete smartphone parameters payload");
  }

  const foundBrand = localDatabase.brands.find(b => b.id === brandId);
  const foundCategory = localDatabase.categories.find(c => c.id === categoryId);

  const brandName = foundBrand ? foundBrand.name : "Custom";
  const categoryName = foundCategory ? foundCategory.name : "Custom";

  const newProductInMemory = {
    id: "prod-" + Date.now(),
    name,
    description: data.description || "Premium smartphone powered by dynamic processor mechanics.",
    brandId,
    brandName,
    categoryId,
    categoryName,
    price: Number(price),
    discountPrice: data.discountPrice ? Number(data.discountPrice) : undefined,
    stock: Number(stock),
    rating: 5.0,
    reviewsCount: 0,
    images: data.images && data.images.length > 0 ? data.images : ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop"],
    specs: {
      processor: specs.processor || "Octa-Core Processor",
      screen: specs.screen || "6.7-inch AMOLED Panel",
      battery: specs.battery || "5000 mAh High Cap",
      camera: specs.camera || "50MP Main Lens System",
      ram: specs.ram || "12GB Standard",
      storageOptions: specs.storageOptions || ["128GB", "256GB"],
      colors: specs.colors || ["Slate Gray", "Polar White"]
    },
    featured: data.featured || false,
    topSelling: data.topSelling || false,
    newArrival: true,
    createdAt: new Date().toISOString()
  };

  localDatabase.products.push(newProductInMemory);

  if (foundBrand) foundBrand.count += 1;
  if (foundCategory) foundCategory.count += 1;

  if (process.env.MONGODB_URI) {
    const dbProd = await Product.create({
      name,
      description: newProductInMemory.description,
      brandId,
      brandName,
      categoryId,
      categoryName,
      price: newProductInMemory.price,
      discountPrice: newProductInMemory.discountPrice,
      images: newProductInMemory.images,
      stock: newProductInMemory.stock,
      rating: 5.0,
      reviewsCount: 0,
      specs: newProductInMemory.specs,
      featured: newProductInMemory.featured,
      topSelling: newProductInMemory.topSelling,
      newArrival: true
    });
    return {
      ...newProductInMemory,
      id: dbProd._id.toString()
    };
  }

  return newProductInMemory;
};

export const updateProduct = async (id, data) => {
  const idx = localDatabase.products.findIndex(p => p.id === id);
  if (idx === -1 && !process.env.MONGODB_URI) {
    throw new Error("Device mapping reference not found");
  }

  let updatedInMemory = null;
  if (idx !== -1) {
    const existing = localDatabase.products[idx];
    updatedInMemory = {
      ...existing,
      ...data,
      id: existing.id,
      createdAt: existing.createdAt
    };
    localDatabase.products[idx] = updatedInMemory;
  }

  if (process.env.MONGODB_URI && id.match(/^[0-9a-fA-F]{24}$/)) {
    const dbProd = await Product.findByIdAndUpdate(id, data, { new: true });
    if (dbProd) {
      return {
        id: dbProd._id.toString(),
        name: dbProd.name,
        description: dbProd.description,
        brandId: dbProd.brandId,
        brandName: dbProd.brandName,
        categoryId: dbProd.categoryId,
        categoryName: dbProd.categoryName,
        price: dbProd.price,
        discountPrice: dbProd.discountPrice,
        images: dbProd.images,
        stock: dbProd.stock,
        rating: dbProd.rating,
        reviewsCount: dbProd.reviewsCount,
        specs: dbProd.specs,
        featured: dbProd.featured,
        topSelling: dbProd.topSelling,
        newArrival: dbProd.newArrival,
        createdAt: dbProd.createdAt
      };
    }
  }

  return updatedInMemory;
};

export const deleteProduct = async (id) => {
  const idx = localDatabase.products.findIndex(p => p.id === id);
  
  if (idx !== -1) {
    const existing = localDatabase.products[idx];
    localDatabase.products.splice(idx, 1);

    const foundBrand = localDatabase.brands.find(b => b.id === existing.brandId);
    const foundCategory = localDatabase.categories.find(c => c.id === existing.categoryId);
    if (foundBrand) foundBrand.count = Math.max(0, foundBrand.count - 1);
    if (foundCategory) foundCategory.count = Math.max(0, foundCategory.count - 1);
  }

  if (process.env.MONGODB_URI && id.match(/^[0-9a-fA-F]{24}$/)) {
    await Product.findByIdAndDelete(id);
  }

  return true;
};

export default {
  getProducts,
  getProductById,
  getSearchSuggestions,
  createProduct,
  updateProduct,
  deleteProduct
};
