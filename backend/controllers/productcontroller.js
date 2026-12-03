import mongoose from "mongoose";
import Product from "../models/product.js";
import Category from "../models/category.js";
import slugify from "../utils/slugify.js";

// Allowed fields for creating/updating products (prevents mass-assignment)
const ALLOWED_PRODUCT_FIELDS = [
  "name",
  "sku",
  "category",
  "brand",
  "description",
  "price",
  "mrp",
  "priceLabel",
  "image",
  "images",
  "specs",
  "stock",
  "lowStockThreshold",
  "featured",
  "isActive",
];

const sanitizeProductPayload = (body) => {
  const payload = {};

  for (const field of ALLOWED_PRODUCT_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }

  if (typeof payload.name === "string") {
    payload.name = payload.name.trim();
    payload.slug = slugify(payload.name);
  }

  if (typeof payload.category === "string") {
    payload.category = payload.category.trim();
  }

  if (typeof payload.brand === "string") {
    payload.brand = payload.brand.trim() || "Various Brands";
  }

  if (payload.price === "" || payload.price === null) {
    payload.price = null;
  } else if (payload.price !== undefined) {
    payload.price = Number(payload.price);
  }

  if (payload.mrp === "" || payload.mrp === null) {
    payload.mrp = null;
  } else if (payload.mrp !== undefined) {
    payload.mrp = Number(payload.mrp);
  }

  if (payload.stock !== undefined) {
    payload.stock = Math.max(0, Number(payload.stock) || 0);
  }

  if (payload.lowStockThreshold !== undefined) {
    payload.lowStockThreshold = Math.max(0, Number(payload.lowStockThreshold) || 5);
  }

  if (Array.isArray(payload.images)) {
    payload.images = payload.images.map((url) => String(url).trim()).filter(Boolean);
    if (!payload.image && payload.images.length > 0) {
      payload.image = payload.images[0];
    }
  }

  if (typeof payload.image === "string") {
    payload.image = payload.image.trim();
    if (payload.image && (!Array.isArray(payload.images) || payload.images.length === 0)) {
      payload.images = [payload.image];
    }
  }

  if (Array.isArray(payload.specs)) {
    payload.specs = payload.specs
      .filter((s) => s?.key?.trim() && s?.value?.trim())
      .map((s) => ({ key: s.key.trim(), value: s.value.trim() }));
  }

  return payload;
};

// 1. GET ALL PRODUCTS (filtering, search, sorting, pagination)
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      inStock,
      featured,
      sort = "newest",
      page = 1,
      limit = 24,
      includeInactive,
    } = req.query;

    const filter = {};
    const isAdmin = req.user?.role === "admin";

    if (!(isAdmin && includeInactive === "true")) {
      filter.isActive = { $ne: false };
    }

    if (category && category !== "all") {
      // Allow matching by either exact Category name or Category slug
      const catDoc = await Category.findOne({
        $or: [
          { slug: category.toLowerCase() },
          { name: new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
        ],
      });
      if (catDoc) {
        filter.category = catDoc.name;
      } else {
        filter.category = new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
      }
    }

    if (brand && brand !== "all") {
      filter.brand = new RegExp(`^${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }

    if (inStock === "true") {
      filter.stock = { $gt: 0 };
    } else if (inStock === "low") {
      filter.$expr = { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$lowStockThreshold"] }] };
    } else if (inStock === "out") {
      filter.stock = 0;
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (minPrice !== undefined && minPrice !== "") {
      filter.price = { ...(filter.price || {}), $gte: Number(minPrice) };
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      filter.price = { ...(filter.price || {}), $lte: Number(maxPrice) };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { name: regex },
        { category: regex },
        { brand: regex },
        { sku: regex },
        { description: regex },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1, _id: -1 },
      "price-asc": { price: 1, createdAt: -1, _id: 1 },
      "price-desc": { price: -1, createdAt: -1, _id: -1 },
      name: { name: 1, _id: 1 },
    };
    const sortOption = sortMap[sort] || sortMap.newest;

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const parsedLimit = limit === "all" ? 0 : Math.min(200, Math.max(1, parseInt(limit, 10) || 24));

    const total = await Product.countDocuments(filter);

    let query = Product.find(filter).sort(sortOption);
    if (parsedLimit > 0) {
      query = query.skip((parsedPage - 1) * parsedLimit).limit(parsedLimit);
    }

    const [products, brands] = await Promise.all([
      query,
      Product.distinct("brand", { isActive: { $ne: false } }),
    ]);

    const pages = parsedLimit > 0 ? Math.max(1, Math.ceil(total / parsedLimit)) : 1;

    const brandMap = new Map();
    for (const rawBrand of brands.filter(Boolean)) {
      const trimmed = rawBrand.trim();
      const key = trimmed.toLowerCase();
      if (!brandMap.has(key)) {
        brandMap.set(key, trimmed);
      }
    }

    return res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: parsedPage,
      pages,
      brands: Array.from(brandMap.values()).sort((a, b) => a.localeCompare(b)),
      products,
    });
  } catch (error) {
    next(error);
  }
};

// 2. GET FEATURED PRODUCTS
export const getFeaturedProducts = async (req, res, next) => {
  try {
    const limit = Math.min(24, Math.max(1, parseInt(req.query.limit, 10) || 8));
    let products = await Product.find({
      isActive: { $ne: false },
      featured: true,
    })
      .sort({ updatedAt: -1 })
      .limit(limit);

    // Fallback to latest active products if none are marked featured yet
    if (products.length === 0) {
      products = await Product.find({ isActive: { $ne: false } })
        .sort({ createdAt: -1 })
        .limit(limit);
    }

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// 3. GET SINGLE PRODUCT (by ObjectId or slug)
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id);
    }
    if (!product) {
      product = await Product.findOne({ slug: id.toLowerCase() });
    }

    const isAdmin = req.user?.role === "admin";
    if (!product || (!isAdmin && product.isActive === false)) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// 4. ADD NEW PRODUCT (Admin only)
export const addProduct = async (req, res, next) => {
  try {
    const payload = sanitizeProductPayload(req.body);

    if (!payload.name || !payload.category) {
      return res.status(400).json({
        success: false,
        message: "Product name and category are required.",
      });
    }

    const categoryDoc = await Category.findOne({
      name: new RegExp(`^${payload.category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });
    if (categoryDoc) {
      payload.category = categoryDoc.name;
      payload.categoryRef = categoryDoc._id;
    }

    if (payload.price === null && !payload.priceLabel) {
      payload.priceLabel = "Request Price";
    }

    const product = await Product.create(payload);

    return res.status(201).json({
      success: true,
      message: "Product added successfully.",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// 5. UPDATE PRODUCT (Admin only, whitelisted fields)
export const updateProduct = async (req, res, next) => {
  try {
    const payload = sanitizeProductPayload(req.body);

    if (payload.category) {
      const categoryDoc = await Category.findOne({
        name: new RegExp(`^${payload.category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
      });
      if (categoryDoc) {
        payload.category = categoryDoc.name;
        payload.categoryRef = categoryDoc._id;
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// 6. QUICK STOCK UPDATE (Admin only)
export const updateProductStock = async (req, res, next) => {
  try {
    const stock = Number(req.body.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number.",
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock },
      { returnDocument: "after", runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Stock updated successfully.",
      product,
    });
  } catch (error) {
    next(error);
  }
};

// 7. DELETE PRODUCT (Admin only)
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
