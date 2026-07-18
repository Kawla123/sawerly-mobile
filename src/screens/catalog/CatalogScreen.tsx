import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { useAppTheme } from "@/context/ThemeContext";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";
import HeroBanner from "@/components/HeroBanner";
import type { ProductFilters } from "@/api/products";
import type { ProductCategory } from "@/types";
import type { RootStackParamList } from "@/navigation/types";
import { radius, spacing } from "@/constants/theme";

const CATEGORIES: { id: ProductCategory | "all"; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "mug", label: "Mugs" },
  { id: "puzzle", label: "Puzzles" },
  { id: "carreau", label: "Carreaux" },
  { id: "coussin", label: "Coussins" },
  { id: "impression-photo", label: "Impressions" },
];

const SORT_OPTIONS: { id: NonNullable<ProductFilters["sortBy"]>; label: string }[] = [
  { id: "newest", label: "Nouveautés" },
  { id: "price_asc", label: "Prix croissant" },
  { id: "price_desc", label: "Prix décroissant" },
];

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function CatalogScreen() {
  const { theme } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [sortBy, setSortBy] = useState<NonNullable<ProductFilters["sortBy"]>>("newest");
  const [search, setSearch] = useState("");

  const { products, loading, error, reload } = useProducts({
    category: category === "all" ? undefined : category,
    sortBy,
    search: search || undefined,
  });

  const filtersHeader = (
    <>
      <HeroBanner
        onPrimaryPress={() => {
          setCategory("all");
          setSearch("");
        }}
        onSecondaryPress={() => {
          setCategory("all");
          setSearch("");
          setSortBy("price_asc");
        }}
      />

      <Text style={[styles.header, { color: theme.text }]}>Catalogue</Text>

      <TextInput
        placeholder="Rechercher un cadeau..."
        placeholderTextColor={theme.textMuted}
        value={search}
        onChangeText={setSearch}
        style={[styles.search, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setCategory(cat.id)}
            style={[
              styles.chip,
              {
                backgroundColor: category === cat.id ? theme.brand : theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={{ color: category === cat.id ? "#FFF" : theme.text, fontSize: 13 }}>{cat.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
        {SORT_OPTIONS.map((opt) => (
          <Pressable
            key={opt.id}
            onPress={() => setSortBy(opt.id)}
            style={[
              styles.chip,
              { backgroundColor: sortBy === opt.id ? theme.brandDark : theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={{ color: sortBy === opt.id ? "#FFF" : theme.text, fontSize: 13 }}>{opt.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {loading && !products.length ? (
        <>
          {filtersHeader}
          <ActivityIndicator style={{ marginTop: spacing.xl }} color={theme.brand} />
        </>
      ) : error ? (
        <>
          {filtersHeader}
          <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
        </>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          numColumns={2}
          ListHeaderComponent={filtersHeader}
          contentContainerStyle={{ paddingHorizontal: spacing.xs, paddingBottom: spacing.xs }}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={theme.brand} />}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
            />
          )}
          ListEmptyComponent={
            <Text style={{ color: theme.textMuted, textAlign: "center", marginTop: spacing.xl }}>
              Aucun produit trouvé.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    fontSize: 24,
    fontWeight: "800",
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  search: {
    marginHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: spacing.sm,
  },
  chipsRow: { flexGrow: 0, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  error: { textAlign: "center", marginTop: spacing.xl },
});
