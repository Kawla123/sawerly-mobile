import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Text, View } from "react-native";
import type { MainTabParamList } from "./types";
import { useAppTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import ChatbotFab from "@/components/ChatbotFab";
import CatalogScreen from "@/screens/catalog/CatalogScreen";
import CartScreen from "@/screens/cart/CartScreen";
import OrdersScreen from "@/screens/orders/OrdersScreen";
import ProfileScreen from "@/screens/profile/ProfileScreen";

const Tab = createBottomTabNavigator<MainTabParamList>();

// Emoji utilisés comme icônes pour éviter une dépendance supplémentaire à une
// librairie d'icônes ; à remplacer par @expo/vector-icons si souhaité.
const TAB_ICONS: Record<keyof MainTabParamList, string> = {
  CatalogTab: "🛍️",
  CartTab: "🛒",
  OrdersTab: "📦",
  ProfileTab: "👤",
};

export default function MainTabs() {
  const { theme } = useAppTheme();
  const { totalItems } = useCart();

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: theme.brand,
          tabBarInactiveTintColor: theme.textMuted,
          tabBarStyle: { backgroundColor: theme.card, borderTopColor: theme.border },
          tabBarIcon: () => <Text style={{ fontSize: 18 }}>{TAB_ICONS[route.name]}</Text>,
        })}
      >
        <Tab.Screen name="CatalogTab" component={CatalogScreen} options={{ title: "Catalogue" }} />
        <Tab.Screen
          name="CartTab"
          component={CartScreen}
          options={{
            title: "Panier",
            tabBarBadge: totalItems > 0 ? totalItems : undefined,
          }}
        />
        <Tab.Screen name="OrdersTab" component={OrdersScreen} options={{ title: "Commandes" }} />
        <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: "Profil" }} />
      </Tab.Navigator>
      {/* Monté uniquement ici : masqué automatiquement sur Customize/Checkout (hors MainTabs) */}
      <ChatbotFab />
    </View>
  );
}
