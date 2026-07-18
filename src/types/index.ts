// Champs alignés sur le vrai modèle Mongoose du backend (product.model.js).
// La catégorie est une chaîne libre côté serveur (pas un enum fermé).
export type ProductCategory = string;

export interface ProductModelVariant {
  id?: string;
  imageUrl?: string;
  label: string;
}

export interface ProductShapeVariant {
  name: string;
  editorImage?: string;
  shape: "rect" | "circle" | "heart" | "hexagon";
}

export interface ProductColorVariant {
  name: string;
  hexColor: string;
  editorImage?: string;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  category: ProductCategory;
  price: number;
  isPromo?: boolean;
  promoPrice?: number;
  imageUrl?: string;
  image?: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
  marketingImages?: string[];
  models?: ProductModelVariant[];
  isCustomizable?: boolean;
  personalizationPrompt?: string;
  hasVariants?: boolean;
  shapeVariants?: ProductShapeVariant[];
  hasColorVariants?: boolean;
  colorVariants?: ProductColorVariant[];
  stock: number;
  rating?: number;
  numReviews?: number;
  favoriteCount?: number;
  createdAt: string;
  // Non fourni par le backend actuel — utilisé par l'éditeur de personnalisation
  // mobile (CustomizeScreen) pour choisir un gabarit visuel ; retombe sur "mug".
  mockupTemplate?: MockupTemplateId;
}

export type MockupTemplateId = "mug" | "puzzle" | "carreau-bois" | "coussin";

// Champs alignés sur le modèle Mongoose réel du backend (frontsawerly/sawerly-ts/backend).
export interface User {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  adresse?: string;
  numTel?: string;
  role: "client" | "admin";
  loyaltyPoints: number;
}

export interface AuthResponse {
  token: string;
}

// Couche de personnalisation appliquée à un produit (photo + texte positionnés)
export interface CustomizationLayer {
  photoUri: string; // uri locale ou distante de la photo uploadée par le client
  photoTransform: {
    x: number;
    y: number;
    scale: number;
    rotation: number; // en degrés
  };
  text?: {
    value: string;
    color: string;
    fontSize: number;
    x: number;
    y: number;
  };
  // Capture locale (data URI / fichier) du rendu final visible par le client, envoyée
  // à la commande pour que l'admin puisse imprimer sans deviner le placement.
  renderedPreviewUri?: string;
}

export interface CartItem {
  id: string; // id local unique de la ligne panier
  product: Product;
  quantity: number;
  customization?: CustomizationLayer;
  unitPrice: number;
}

export type OrderStatus =
  | "en_attente"
  | "confirmee"
  | "en_preparation"
  | "expediee"
  | "livree"
  | "annulee";

export type PaymentMethod = "cod" | "virement" | "flouci";

export interface OrderItem {
  product: string; // id produit
  productName: string;
  quantity: number;
  unitPrice: number;
  customization?: CustomizationLayer;
}

export interface Order {
  _id: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    postalCode?: string;
  };
  createdAt: string;
  adminNotes?: string;
}

export interface ApiError {
  message: string;
  status?: number;
}
