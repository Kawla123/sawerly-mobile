import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/types";
import { fetchOrderById } from "@/api/orders";
import type { Order } from "@/types";
import { useAppTheme } from "@/context/ThemeContext";
import StatusBadge from "@/components/StatusBadge";
import { formatCurrency } from "@/utils/currency";
import { radius, spacing } from "@/constants/theme";
import { format } from "date-fns";

type Props = NativeStackScreenProps<RootStackParamList, "OrderDetail">;

export default function OrderDetailScreen({ route }: Props) {
  const { orderId } = route.params;
  const { theme } = useAppTheme();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchOrderById(orderId);
        setOrder(data);
      } catch (err: any) {
        setError(err?.message ?? "Commande introuvable.");
      } finally {
        setLoading(false);
      }
    })();
  }, [orderId]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.brand} />
      </View>
    );
  }

  if (error || !order) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.danger }}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.text }]}>
          Commande #{order._id.slice(-6).toUpperCase()}
        </Text>
        <StatusBadge status={order.status} />
      </View>
      <Text style={{ color: theme.textMuted, marginBottom: spacing.lg }}>
        Passée le {format(new Date(order.createdAt), "dd/MM/yyyy 'à' HH:mm")}
      </Text>

      <Text style={[styles.section, { color: theme.text }]}>Articles</Text>
      {order.items.map((item, index) => (
        <View key={index} style={[styles.itemCard, { borderColor: theme.border, backgroundColor: theme.card }]}>
          {item.customization?.renderedPreviewUri && (
            <Image source={{ uri: item.customization.renderedPreviewUri }} style={styles.itemImage} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontWeight: "700" }}>{item.productName}</Text>
            <Text style={{ color: theme.textMuted, fontSize: 13 }}>
              {item.quantity} x {formatCurrency(item.unitPrice)}
            </Text>
            {item.customization && (
              <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
                Photo originale et rendu final transmis pour impression.
              </Text>
            )}
          </View>
        </View>
      ))}

      <Text style={[styles.section, { color: theme.text }]}>Livraison</Text>
      <Text style={{ color: theme.textMuted }}>
        {order.shippingAddress.fullName} · {order.shippingAddress.phone}
        {"\n"}
        {order.shippingAddress.address}, {order.shippingAddress.city}
      </Text>

      <View style={styles.totalRow}>
        <Text style={{ color: theme.textMuted }}>Total</Text>
        <Text style={[styles.total, { color: theme.text }]}>{formatCurrency(order.total)}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: spacing.lg },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 18, fontWeight: "800" },
  section: { fontSize: 15, fontWeight: "800", marginTop: spacing.lg, marginBottom: spacing.sm },
  itemCard: { flexDirection: "row", gap: spacing.md, borderWidth: 1, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm },
  itemImage: { width: 64, height: 64, borderRadius: radius.sm },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.lg },
  total: { fontSize: 18, fontWeight: "800" },
});
