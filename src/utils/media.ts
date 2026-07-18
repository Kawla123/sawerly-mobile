import { MEDIA_BASE_URL } from "@/api/client";
import type { Product } from "@/types";

// Équivalent mobile de resolveUrl() dans ProductDetails.tsx (site web) :
// les chemins relatifs (/uploads/...) pointent vers le serveur backend.
export function resolveMediaUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  if (raw.startsWith("http") || raw.startsWith("data:") || raw.startsWith("blob:")) return raw;
  return `${MEDIA_BASE_URL}${raw}`;
}

// Image principale d'un produit, pour les vignettes de liste (catalogue, panier).
export function getProductThumbnail(product: Product): string | undefined {
  const raw = product.marketingImages?.[0] ?? product.image ?? product.mediaUrl ?? product.imageUrl;
  return resolveMediaUrl(raw);
}

// Galerie complète (photos marketing + modèles/variantes), pour la page produit.
export function getProductGallery(product: Product): { url: string; label: string }[] {
  const marketing = product.marketingImages?.length
    ? product.marketingImages
    : [product.mediaUrl ?? product.image ?? product.imageUrl].filter((v): v is string => !!v);

  const images = [
    ...marketing.map((url, i) => ({ url: resolveMediaUrl(url)!, label: i === 0 ? "Principal" : `Photo ${i + 1}` })),
    ...(product.models ?? [])
      .filter((m) => m.imageUrl)
      .map((m) => ({ url: resolveMediaUrl(m.imageUrl)!, label: m.label })),
  ];

  return images;
}
