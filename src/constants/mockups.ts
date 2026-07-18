import type { MockupTemplateId } from "@/types";

// Mockups de fond utilisés par l'éditeur de personnalisation pour prévisualiser
// le rendu final (mug, puzzle, carreau bois, coussin), équivalent des templates
// canvas (Fabric.js) du site web. À remplacer par les vrais visuels produit
// (Cloudinary) une fois fournis — ce sont des placeholders génériques par catégorie.
export const MOCKUP_BACKGROUNDS: Record<MockupTemplateId, string> = {
  mug: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80",
  puzzle: "https://images.unsplash.com/photo-1595231712325-9fce33f66466?w=800&q=80",
  "carreau-bois": "https://images.unsplash.com/photo-1509937528035-ad76254b0356?w=800&q=80",
  coussin: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e6?w=800&q=80",
};

// Zone (en % de la surface du mockup) où la photo du client doit être positionnée
// par défaut, propre à chaque support.
export const MOCKUP_PRINT_AREA: Record<MockupTemplateId, { width: number; height: number }> = {
  mug: { width: 0.55, height: 0.55 },
  puzzle: { width: 0.8, height: 0.8 },
  "carreau-bois": { width: 0.6, height: 0.6 },
  coussin: { width: 0.6, height: 0.6 },
};
