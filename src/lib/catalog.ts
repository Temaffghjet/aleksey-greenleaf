import catalogJson from "../../data/catalog.json";
import type { CatalogData, Category, Partner, Product } from "./types";

const data = catalogJson as CatalogData;

export function getCatalog(): CatalogData {
  return data;
}

export function getPartnerBySlug(slug: string): Partner | undefined {
  return data.partner.slug === slug ? data.partner : undefined;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return data.categories.find((c) => c.slug === slug);
}

export function getProductBySlug(slug: string): Product | undefined {
  return data.products.find((p) => p.slug === slug && p.active);
}

export function getProductsForCategory(categoryId: string | "all"): Product[] {
  const list = data.products.filter((p) => p.active);
  if (categoryId === "all") {
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  if (categoryId === "new") {
    return list
      .filter((p) => p.categoryId === "new" || p.tags.includes("new"))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
  if (categoryId === "promos") {
    return list
      .filter((p) => p.categoryId === "promos" || p.tags.includes("promo"))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return list
    .filter((p) => p.categoryId === categoryId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return getProductsForCategory("all");
  return data.products.filter(
    (p) =>
      p.active &&
      (p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)),
  );
}
