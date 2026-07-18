import apiClient from "./client";
import type { CartItem, Order, PaymentMethod } from "@/types";

export interface CreateOrderPayload {
  items: CartItem[];
  paymentMethod: PaymentMethod;
  shippingAddress: Order["shippingAddress"];
}

// Le backend attend probablement les items sous une forme plus légère
// (id produit + quantité + customisation) plutôt que l'objet Product complet.
// On adapte ici pour ne pas coupler l'UI (CartItem) au contrat réseau.
function toApiPayload(payload: CreateOrderPayload) {
  return {
    paymentMethod: payload.paymentMethod,
    shippingAddress: payload.shippingAddress,
    items: payload.items.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      customization: item.customization,
    })),
  };
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const { data } = await apiClient.post<Order>("/orders", toApiPayload(payload));
  return data;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const { data } = await apiClient.get<Order[]>("/orders");
  return data;
}

export async function fetchOrderById(id: string): Promise<Order> {
  const { data } = await apiClient.get<Order>(`/orders/${id}`);
  return data;
}
