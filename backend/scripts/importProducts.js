import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Product from "../models/product.js";
import Category from "../models/category.js";
import products from "../data/legacyProducts.js";
import { seedDefaults } from "../utils/seedDefaults.js";
import slugify from "../utils/slugify.js";

const importProducts = async () => {
  try {
    // 1. Connect to MongoDB & ensure default categories exist
    await connectDB();
    await seedDefaults();

    const categoryDocs = await Category.find();
    const categoryByName = new Map(
      categoryDocs.map((cat) => [cat.name.toLowerCase(), cat])
    );

    console.log("Starting product import...");

    // 2. Prepare upsert operations (updates legacy entries with prices/stock/specs if missing, or inserts new ones)
    const operations = [];

    for (const item of products) {
      let categoryDoc = categoryByName.get(item.category.toLowerCase());
      if (!categoryDoc) {
        categoryDoc = await Category.create({
          name: item.category,
          slug: slugify(item.category),
          isActive: true,
        });
        categoryByName.set(categoryDoc.name.toLowerCase(), categoryDoc);
      }

      const numericPrice = typeof item.price === "number" ? item.price : null;
      const numericMrp = typeof item.mrp === "number" ? item.mrp : null;
      const imageUrl = item.image || "";

      operations.push({
        updateOne: {
          filter: {
            sku: item.sku,
          },
          update: {
            $set: {
              name: item.name,
              slug: slugify(item.name),
              sku: item.sku,
              category: categoryDoc.name,
              categoryRef: categoryDoc._id,
              brand: item.brand || "Various Brands",
              description: item.description || "",
              price: numericPrice,
              mrp: numericMrp,
              priceLabel:
                numericPrice !== null
                  ? ""
                  : typeof item.price === "string"
                  ? item.price
                  : item.priceLabel || "Request Price",
              image: imageUrl,
              images: imageUrl ? [imageUrl] : [],
              specs: Array.isArray(item.specs) ? item.specs : [],
              stock: typeof item.stock === "number" ? item.stock : 10,
              lowStockThreshold: 5,
              featured: Boolean(item.featured),
              isActive: true,
            },
          },
          upsert: true,
        },
      });
    }

    // Remove older un-SKU'd seed duplicates if any exist with exact matching name+category before upsert
    const legacyNames = products.map((p) => p.name);
    await Product.deleteMany({
      $or: [
        { sku: { $in: ["", null] }, name: { $in: legacyNames } },
        { sku: { $exists: false } },
      ],
    });

    // 3. Import products into MongoDB
    const result = await Product.bulkWrite(operations);

    // 4. Display import results
    console.log("--------------------------------");
    console.log("Product import completed!");
    console.log("Total products processed:", products.length);
    console.log("New products inserted:", result.upsertedCount);
    console.log("Existing products updated:", result.modifiedCount);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Product Import Failed:", error.message);
    process.exitCode = 1;
  } finally {
    // 5. Close MongoDB connection
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB connection closed.");
    }
  }
};

importProducts();
