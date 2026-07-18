import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { OrderStatus } from "@/types";
import { useAppTheme } from "@/context/ThemeContext";
import { radius, spacing } from "@/constants/theme";

const STATUS_LABELS: Record<OrderStatus, string> = {
  en_attente: "En attente",
  confirmee: "Confirmée",
  en_preparation: "En préparation",
  expediee: "Expédiée",
  livree: "Livrée",
  annulee: "Annulée",
};

function statusColor(status: OrderStatus, theme: ReturnType<typeof useAppTheme>["theme"]) {
  switch (status) {
    case "livree":
      return theme.success;
    case "annulee":
      return theme.danger;
    case "expediee":
    case "en_preparation":
      return theme.warning;
    default:
      return theme.brand;
  }
}

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const { theme } = useAppTheme();
  const color = statusColor(status, theme);

  return (
    <View style={[styles.badge, { backgroundColor: `${color}22`, borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  text: { fontSize: 12, fontWeight: "700" },
});
