import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "@/context/ThemeContext";
import { formatCurrency } from "@/utils/currency";
import type { Product } from "@/types";

export default function PriceTag({ product }: { product: Product }) {
  const { theme } = useAppTheme();
  const hasPromo = !!product.isPromo && product.promoPrice != null;

  return (
    <View style={styles.row}>
      <Text style={[styles.price, { color: hasPromo ? theme.danger : theme.text }]}>
        {formatCurrency(hasPromo ? product.promoPrice! : product.price)}
      </Text>
      {hasPromo && (
        <Text style={[styles.strike, { color: theme.textMuted }]}>
          {formatCurrency(product.price)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  price: { fontSize: 16, fontWeight: "700" },
  strike: { fontSize: 13, textDecorationLine: "line-through" },
});
