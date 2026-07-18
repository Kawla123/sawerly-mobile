import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Product } from "@/types";
import { useAppTheme } from "@/context/ThemeContext";
import { radius, spacing } from "@/constants/theme";
import { getProductThumbnail } from "@/utils/media";
import PriceTag from "./PriceTag";

export default function ProductCard({ product, onPress }: { product: Product; onPress: () => void }) {
  const { theme } = useAppTheme();
  const cover = getProductThumbnail(product);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      {cover && <Image source={{ uri: cover }} style={styles.image} resizeMode="cover" />}
      <View style={styles.body}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>
          {product.name}
        </Text>
        <PriceTag product={product} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, margin: spacing.xs, borderRadius: radius.md, borderWidth: 1, overflow: "hidden" },
  image: { width: "100%", aspectRatio: 1 },
  body: { padding: spacing.sm },
  name: { fontSize: 14, fontWeight: "600", marginBottom: 4 },
});
