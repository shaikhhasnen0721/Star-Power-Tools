import bcrypt from "bcryptjs";
import Category from "../models/category.js";
import Settings from "../models/settings.js";
import Product from "../models/product.js";
import User from "../models/user.js";
import legacyProducts from "../data/legacyProducts.js";
import slugify from "./slugify.js";

export const DEFAULT_CATEGORIES = [
  {
    name: "Drilling Machines",
    icon: "Drill",
    description: "Impact drills, rotary hammers, and cordless drilling systems",
    image: "/images/Drill-Machine.jpg",
    sortOrder: 1,
  },
  {
    name: "Grinding Machines",
    icon: "Disc",
    description: "Angle grinders, die grinders, and heavy-duty surface tools",
    image: "/images/Grinder-machine.jpg",
    sortOrder: 2,
  },
  {
    name: "Cutting Machines",
    icon: "Scissors",
    description: "Marble cutters, tile saws, and precision wood cutters",
    image: "/images/cutter-machine.webp",
    sortOrder: 3,
  },
  {
    name: "Cut - off Machine",
    icon: "CircleDot",
    description: "High-speed 355mm chop saws for steel, pipe, and rebar cutting",
    image: "/images/cut-off.webp",
    sortOrder: 4,
  },
  {
    name: "Blower Machines",
    icon: "Wind",
    description: "High-airflow electric blowers and 2-in-1 vacuum cleaners",
    image: "/images/blower-machine.jpg",
    sortOrder: 5,
  },
  {
    name: "Breaker Machines",
    icon: "Hammer",
    description: "Heavy-duty demolition hammers and percussion breakers",
    image: "/images/breaker-machine.jpg",
    sortOrder: 6,
  },
  {
    name: "Cutting Blades",
    icon: "Disc3",
    description: "Diamond blades, abrasive cut-off discs, and TCT saw blades",
    image: "/images/cutting-blades.jpg",
    sortOrder: 7,
  },
  {
    name: "Accessories",
    icon: "Wrench",
    description: "Chucks, carbon brushes, drill bits, and genuine spare parts",
    image: "/images/801-forever-gold.jpg",
    sortOrder: 8,
  },
];

/**
 * Ensures initial Category, Settings, Product catalog (on empty DB),
 * and initial Owner Admin (when ADMIN_EMAIL/ADMIN_PASSWORD are set and no admin exists)
 * are bootstrapped cleanly on first cloud deployment.
 */
export const seedDefaults = async () => {
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    const docs = DEFAULT_CATEGORIES.map((cat) => ({
      ...cat,
      slug: slugify(cat.name),
      isActive: true,
    }));
    await Category.insertMany(docs);
    console.log(`Seeded ${docs.length} default categories.`);
  }

  const settingsExists = await Settings.findOne({ singletonKey: "main" });
  if (!settingsExists) {
    await Settings.create({ singletonKey: "main" });
    console.log("Seeded default shop settings.");
  }

  // Bootstrap 98-product catalog automatically on an empty cloud database
  const productCount = await Product.countDocuments();
  if (productCount === 0 && legacyProducts.length > 0) {
    const categoryDocs = await Category.find();
    const categoryByName = new Map(
      categoryDocs.map((cat) => [cat.name.toLowerCase(), cat])
    );

    const docs = legacyProducts.map((item) => {
      const catDoc = categoryByName.get(item.category.toLowerCase());
      const numericPrice = typeof item.price === "number" ? item.price : null;
      const imageUrl = item.image || "";
      return {
        name: item.name,
        slug: slugify(item.name),
        sku: item.sku,
        category: catDoc ? catDoc.name : item.category,
        categoryRef: catDoc ? catDoc._id : null,
        brand: item.brand || "Various Brands",
        description: item.description || "",
        price: numericPrice,
        mrp: typeof item.mrp === "number" ? item.mrp : null,
        priceLabel: numericPrice !== null ? "" : item.priceLabel || "Request Price",
        image: imageUrl,
        images: imageUrl ? [imageUrl] : [],
        specs: Array.isArray(item.specs) ? item.specs : [],
        stock: typeof item.stock === "number" ? item.stock : 10,
        lowStockThreshold: 5,
        featured: Boolean(item.featured),
        isActive: true,
      };
    });

    await Product.insertMany(docs);
    console.log(`Seeded ${docs.length} initial products.`);
  } else if (legacyProducts.length > 0) {
    // Ensure seeded /images/ placeholder photos stay synced to unique catalog images without overwriting /uploads/
    const existing = await Product.find(
      { sku: { $in: legacyProducts.map((p) => p.sku) } },
      { _id: 1, sku: 1, image: 1 }
    ).lean();
    const bySku = new Map(existing.map((doc) => [doc.sku, doc]));
    const ops = [];
    for (const item of legacyProducts) {
      const current = bySku.get(item.sku);
      if (!current) continue;
      const curImg = current.image || "";
      const isCustomUpload = curImg.startsWith("/uploads/");
      if (!isCustomUpload && curImg !== item.image) {
        ops.push({
          updateOne: {
            filter: { _id: current._id },
            update: { $set: { image: item.image, images: item.image ? [item.image] : [] } },
          },
        });
      }
    }
    if (ops.length > 0) {
      await Product.bulkWrite(ops);
      console.log(`Synced ${ops.length} unique catalog product images.`);
    }
  }

  // Bootstrap initial Shop Owner account if none exist and env vars are configured
  const adminCount = await User.countDocuments({ role: "admin" });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminCount === 0 && adminEmail && adminPassword && String(adminPassword).length >= 8) {
    const passwordHash = await bcrypt.hash(String(adminPassword), 10);
    await User.findOneAndUpdate(
      { email: adminEmail },
      {
        $set: {
          name: process.env.ADMIN_NAME?.trim() || "Shop Owner",
          email: adminEmail,
          passwordHash,
          role: "admin",
          isActive: true,
        },
      },
      { upsert: true }
    );
    console.log(`Bootstrapped initial admin account: ${adminEmail}`);
  }
};
