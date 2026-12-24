import { accessorySubtypes, categories, type Product } from "@/lib/data";

export const LAPTOP_SLUGS = ["dell-laptop", "hp-laptop", "lenovo-laptop", "macbook"];
export const ACCESSORY_SLUGS = accessorySubtypes.map((s) => s.value);

/** Older links and bookmarks that never matched a real category. */
const ALIASES: Record<string, string> = {
  headsets: "headphones",
  storage: "accessories-other",
  laptop: "laptops",
  desktop: "cpu-desktop",
  desktops: "cpu-desktop",
};

export type Family = "all" | "laptops" | "accessories" | "other";

export interface CategoryView {
  slug: string;
  title: string;
  description: string;
  family: Family;
  /** Product categories included. null means everything. */
  includes: string[] | null;
  parent?: { label: string; path: string };
  siblings: { label: string; path: string }[];
}

const laptopSiblings = [
  { label: "All laptops", path: "/category/laptops" },
  ...categories.filter((c) => LAPTOP_SLUGS.includes(c.slug)).map((c) => ({ label: c.name, path: `/category/${c.slug}` })),
];
const accessorySiblings = [
  { label: "All accessories", path: "/category/accessories" },
  ...accessorySubtypes.map((s) => ({ label: s.label, path: `/category/${s.value}` })),
];
const topSiblings = [
  { label: "Everything", path: "/category/all" },
  { label: "Laptops", path: "/category/laptops" },
  { label: "Desktops", path: "/category/cpu-desktop" },
  { label: "Printers", path: "/category/printers" },
  { label: "Accessories", path: "/category/accessories" },
];

const DESCRIPTIONS: Record<string, string> = {
  "dell-laptop": "Inspiron, Latitude and other Dell laptops for study, home and office.",
  "hp-laptop": "HP laptops for everyday work, travel and gaming.",
  "lenovo-laptop": "IdeaPad, ThinkPad and other Lenovo laptops.",
  macbook: "MacBook Air and MacBook Pro.",
  "cpu-desktop": "Desktops and CPUs for home, office and custom builds.",
  printers: "Ink tank and laser printers for home and office.",
};

export function resolveCategory(rawSlug: string | undefined): CategoryView {
  const slug = ALIASES[rawSlug || ""] || rawSlug || "all";

  if (slug === "all") {
    return { slug, title: "All products", description: "Everything we currently list online.", family: "all", includes: null, siblings: topSiblings };
  }
  if (slug === "laptops") {
    return { slug, title: "Laptops", description: "Dell, HP, Lenovo and Apple laptops in one place.", family: "laptops", includes: LAPTOP_SLUGS, siblings: laptopSiblings };
  }
  if (slug === "accessories") {
    return { slug, title: "Accessories", description: "Keyboards, monitors, storage, cables and the rest.", family: "accessories", includes: ["accessories", ...ACCESSORY_SLUGS], siblings: accessorySiblings };
  }

  const subtype = accessorySubtypes.find((s) => s.value === slug);
  if (subtype) {
    return {
      slug, title: subtype.label, description: "", family: "accessories", includes: [slug],
      parent: { label: "Accessories", path: "/category/accessories" }, siblings: accessorySiblings,
    };
  }

  const known = categories.find((c) => c.slug === slug);
  const isLaptop = LAPTOP_SLUGS.includes(slug);
  const title = slug === "cpu-desktop" ? "Desktops" : known?.name || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    slug, title,
    description: DESCRIPTIONS[slug] || "",
    family: isLaptop ? "laptops" : "other",
    includes: [slug],
    parent: isLaptop ? { label: "Laptops", path: "/category/laptops" } : undefined,
    siblings: isLaptop ? laptopSiblings : topSiblings,
  };
}

export function categoryLabel(slug: string): string {
  return resolveCategory(slug).title;
}

export function discountPercent(product: Pick<Product, "price" | "originalPrice">): number {
  if (!product.originalPrice || product.originalPrice <= product.price) return 0;
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
}

export function searchProducts(products: Product[], query: string): Product[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products
    .map((p) => {
      const name = p.name.toLowerCase();
      const rest = [p.brand, p.category.replace(/-/g, " "), categoryLabel(p.category), ...p.specs].join(" ").toLowerCase();
      if (!terms.every((t) => name.includes(t) || rest.includes(t))) return null;
      const score = terms.reduce((sum, t) => sum + (name.startsWith(t) ? 3 : name.includes(t) ? 2 : 1), 0);
      return { p, score };
    })
    .filter((x): x is { p: Product; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

export const BUDGETS = [
  { label: "Under ₹25,000", min: 0, max: 25000 },
  { label: "₹25,000 to ₹50,000", min: 25000, max: 50000 },
  { label: "₹50,000 to ₹1 lakh", min: 50000, max: 100000 },
  { label: "Above ₹1 lakh", min: 100000, max: 0 },
];

export function budgetParam(min: number, max: number): string {
  return `${min}-${max || ""}`;
}
