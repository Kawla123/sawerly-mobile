import React from "react";
import { FlatList, Image, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCart } from "@/context/CartContext";
import { useAppTheme } from "@/context/ThemeContext";
import { formatCurrency } from "@/utils/currency";
import Button from "@/components/Button";
import type { RootStackParamList } from "@/navigation/types";
import type { CartItem } from "@/types";
import { getProductThumbnail } from "@/utils/media";
import { radius, spacing } from "@/constants/theme";

type Nav = NativeStackNavigationProp<RootStackParamList>;

function CartRow({ item }: { item: CartItem }) {
  const { theme } = useAppTheme();
  const { removeItem, updateQuantity } = useCart();
  const thumbnail = item.customization?.renderedPreviewUri ?? getProductThumbnail(item.product);

  return (
    <View style={[styles.row, { borderColor: theme.border, backgroundColor: theme.card }]}>
      {thumbnail && <Image source={{ uri: thumbnail }} style={styles.thumbnail} />}
      <View style={{ flex: 1 }}>
        <Text style={{ color: theme.text, fontWeight: "700" }} numberOfLines={1}>
          {item.product.name}
        </Text>
        {item.customization && (
          <Text style={{ color: theme.textMuted, fontSize: 12 }}>Personnalisé</Text>
        )}
        <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 4 }}>
          {formatCurrency(item.unitPrice)} x {item.quantity}
        </Text>

        <View style={styles.qtyRow}>
          <Text
            style={[styles.qtyBtn, { borderColor: theme.border, color: theme.text }]}
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
          >
            −
          </Text>
          <Text style={{ color: theme.text, marginHorizontal: spacing.sm }}>{item.quantity}</Text>
          <Text
            style={[styles.qtyBtn, { borderColor: theme.border, color: theme.text }]}
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
          >
            +
          </Text>
          <Text style={{ color: theme.danger, marginLeft: spacing.lg }} onPress={() => removeItem(item.id)}>
            Retirer
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const { items, totalPrice } = useCart();
  const { theme } = useAppTheme();
  const navigation = useNavigation<Nav>();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.header, { color: theme.text }]}>Mon panier</Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 140 }}
        renderItem={({ item }) => <CartRow item={item} />}
        ListEmptyComponent={
          <Text style={{ color: theme.textMuted, textAlign: "center", marginTop: spacing.xl }}>
            Votre panier est vide.
          </Text>
        }
      />

      {items.length > 0 && (
        <View style={[styles.footer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.totalRow}>
            <Text style={{ color: theme.textMuted }}>Total</Text>
            <Text style={[styles.total, { color: theme.text }]}>{formatCurrency(totalPrice)}</Text>
          </View>
          <Button title="Passer la commande" onPress={() => navigation.navigate("Checkout")} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: spacing.xl },
  header: { fontSize: 24, fontWeight: "800", paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  row: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  thumbnail: { width: 72, height: 72, borderRadius: radius.sm },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.sm },
  qtyBtn: { borderWidth: 1, width: 28, height: 28, textAlign: "center", lineHeight: 26, borderRadius: 6 },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, padding: spacing.md, borderTopWidth: 1 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.md },
  total: { fontSize: 20, fontWeight: "800" },
});
