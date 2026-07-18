import type { NavigatorScreenParams } from "@react-navigation/native";
import type { CustomizationLayer, Product } from "@/types";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  CatalogTab: undefined;
  CartTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList>;
  ProductDetail: { productId: string };
  Customize: { product: Product };
  Checkout: undefined;
  OrderDetail: { orderId: string };
};

// Résultat renvoyé par l'éditeur de personnalisation vers l'écran appelant.
export type CustomizeResult = CustomizationLayer;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
