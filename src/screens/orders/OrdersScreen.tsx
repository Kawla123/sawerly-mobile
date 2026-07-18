import React, { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { fetchMyOrders } from "@/api/orders";
import type { Order } from "@/types";
import { useAppTheme } from "@/context/ThemeContext";
import StatusBadge from "@/components/StatusBadge";
import { formatCurrency } from "@/utils/currency";
import type { RootStackParamList } from "@/navigation/types";
import { radius, spacing } from "@/constants/theme";
import { format } from "date-fns";

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function OrdersScreen() {
  const { theme } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchMyOrders();
      setOrders(data.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
      setError(null);
    } catch (err: any) {
      setError(err?.message ?? "Impossible de charger vos commandes.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Recharge à chaque retour sur l'écran (ex: après une nouvelle commande),
  // pour refléter le suivi en temps réel du statut.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.header, { color: theme.text }]}>Mes commandes</Text>

      {loading && !orders.length ? (
        <ActivityIndicator style={{ marginTop: spacing.xl }} color={theme.brand} />
      ) : error ? (
        <Text style={{ color: theme.danger, textAlign: "center", marginTop: spacing.xl }}>{error}</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: spacing.md }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={theme.brand} />}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => navigation.navigate("OrderDetail", { orderId: item._id })}
              style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <View style={styles.cardHeader}>
                <Text style={{ color: theme.text, fontWeight: "700" }}>
                  Commande #{item._id.slice(-6).toUpperCase()}
                </Text>
                <StatusBadge status={item.status} />
              </View>
              <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 4 }}>
                {format(new Date(item.createdAt), "dd/MM/yyyy")} · {item.items.length} article(s)
              </Text>
              <Text style={{ color: theme.text, fontWeight: "700", marginTop: spacing.sm }}>
                {formatCurrency(item.total)}
              </Text>
            </Pressable>
          )}
          ListEmptyComponent={
            <Text style={{ color: theme.textMuted, textAlign: "center", marginTop: spacing.xl }}>
              Aucune commande pour le moment.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: spacing.xl },
  header: { fontSize: 24, fontWeight: "800", paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
