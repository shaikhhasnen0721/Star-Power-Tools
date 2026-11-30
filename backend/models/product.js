import mongoose from "mongoose";
import slugify from "../utils/slugify.js";

/**
 * Product schema keeps legacy fields (`image`, `category`, `priceLabel`)
 * while adding e-commerce fields (`images`, `sku`, `slug`, `specs`, `mrp`, etc.).
 */
const specSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
    },
    value: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
    },
    sku: {
      type: String,
      trim: true,
      default: "",
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    categoryRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    brand: {
      type: String,
      default: "Various Brands",
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      default: null,
      min: 0,
    },
    mrp: {
      type: Number,
      default: null,
      min: 0,
    },
    priceLabel: {
      type: String,
      default: "Request Price",
    },
    image: {
      type: String,
      default: "",
    },
    images: {
      type: [String],
      default: [],
    },
    specs: {
      type: [specSchema],
      default: [],
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Keep slug and primary image synchronized before saving
productSchema.pre("save", function () {
  if (!this.slug && this.name) {
    this.slug = slugify(this.name);
  }
  if (!this.image && Array.isArray(this.images) && this.images.length > 0) {
    this.image = this.images[0];
  } else if (this.image && (!Array.isArray(this.images) || this.images.length === 0)) {
    this.images = [this.image];
  }
});

const Product = mongoose.model("Product", productSchema);

export default Product;
