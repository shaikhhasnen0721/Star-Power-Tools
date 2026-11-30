/**
 * Converts a text string (such as a product or category name)
 * into a clean, URL-friendly lowercase slug.
 */
export default function slugify(text = "") {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
