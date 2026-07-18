import apiClient from "./client";
import type { Product, ProductCategory } from "@/types";

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface ProductFilters {
  category?: ProductCategory;
  sortBy?: "price_asc" | "price_desc" | "newest";
  search?: string;
}

// Le backend (product.controller.js) n'accepte qu'un paramètre `sort` (convention Mongoose,
// ex: "-price") et n'a pas de recherche texte côté serveur — la recherche se fait donc
// côté client (comme sur CadeauxPersonnalises.tsx sur le site web).
const SORT_MAP: Record<NonNullable<ProductFilters["sortBy"]>, string> = {
  newest: "-createdAt",
  price_asc: "price",
  price_desc: "-price",
};

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const { data } = await apiClient.get<ApiEnvelope<Product[]>>("/products", {
    params: {
      category: filters.category,
      sort: filters.sortBy ? SORT_MAP[filters.sortBy] : undefined,
    },
  });
  const products = data.data ?? [];
  if (!filters.search) return products;

  const query = filters.search.trim().toLowerCase();
  return products.filter(
    (p) => p.name.toLowerCase().includes(query) || (p.description ?? "").toLowerCase().includes(query)
  );
}

export async function fetchProductById(id: string): Promise<Product> {
  const { data } = await apiClient.get<ApiEnvelope<Product>>(`/products/${id}`);
  return data.data!;
}
