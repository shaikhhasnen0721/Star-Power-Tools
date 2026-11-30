import Category from "../models/category.js";
import Product from "../models/product.js";
import slugify from "../utils/slugify.js";

// GET /api/categories
export const getCategories = async (req, res, next) => {
  try {
    const isAdmin = req.user?.role === "admin";
    const filter = isAdmin && req.query.includeInactive === "true" ? {} : { isActive: true };

    const [categories, productCounts] = await Promise.all([
      Category.find(filter).sort({ sortOrder: 1, name: 1 }),
      Product.aggregate([
        { $match: { isActive: { $ne: false } } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(productCounts.map((c) => [c._id, c.count]));
    const enriched = categories.map((cat) => ({
      ...cat.toObject(),
      productCount: countMap.get(cat.name) || 0,
    }));

    return res.status(200).json({
      success: true,
      count: enriched.length,
      categories: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/categories (Admin)
export const createCategory = async (req, res, next) => {
  try {
    const { name, description = "", icon = "Wrench", image = "", sortOrder = 0, isActive = true } =
      req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const category = await Category.create({
      name: name.trim(),
      slug: slugify(name),
      description: String(description).trim(),
      icon: String(icon).trim() || "Wrench",
      image: String(image).trim(),
      sortOrder: Number(sortOrder) || 0,
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/categories/:id (Admin)
export const updateCategory = async (req, res, next) => {
  try {
    const existing = await Category.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const previousName = existing.name;
    const { name, description, icon, image, sortOrder, isActive } = req.body;

    if (typeof name === "string" && name.trim()) {
      existing.name = name.trim();
      existing.slug = slugify(name);
    }
    if (description !== undefined) existing.description = String(description).trim();
    if (icon !== undefined) existing.icon = String(icon).trim() || "Wrench";
    if (image !== undefined) existing.image = String(image).trim();
    if (sortOrder !== undefined) existing.sortOrder = Number(sortOrder) || 0;
    if (isActive !== undefined) existing.isActive = Boolean(isActive);

    await existing.save();

    // Keep product category strings in sync if category was renamed
    if (previousName !== existing.name) {
      await Product.updateMany(
        { category: previousName },
        { $set: { category: existing.name, categoryRef: existing._id } }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category: existing,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/categories/:id (Admin)
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const linkedProducts = await Product.countDocuments({ category: category.name });
    if (linkedProducts > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete "${category.name}" while ${linkedProducts} product(s) belong to it. Reassign them or deactivate the category instead.`,
      });
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
