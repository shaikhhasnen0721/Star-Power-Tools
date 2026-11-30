import Category from "../models/category.js";
import Settings from "../models/settings.js";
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
 * Ensures initial Category and Settings documents exist in MongoDB
 * so the storefront and admin panel always have valid baseline data.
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
};
