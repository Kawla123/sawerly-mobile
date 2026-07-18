import React, { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/types";
import { fetchProductById } from "@/api/products";
import type { Product } from "@/types";
import { useAppTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import { getProductGallery } from "@/utils/media";
import PriceTag from "@/components/PriceTag";
import Button from "@/components/Button";
import { brandGradient, radius, spacing } from "@/constants/theme";

type Props = NativeStackScreenProps<RootStackParamList, "ProductDetail">;

export default function ProductDetailScreen({ route, navigation }: Props) {
  const { productId } = route.params;
  const { theme } = useAppTheme();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedModelIdx, setSelectedModelIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [personalizationNote, setPersonalizationNote] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchProductById(productId);
        setProduct(data);
      } catch (err: any) {
        setError(err?.message ?? "Produit introuvable.");
      } finally {
        setLoading(false);
      }
    })();
  }, [productId]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator color={theme.brand} />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.danger }}>{error ?? "Produit introuvable."}</Text>
      </View>
    );
  }

  const gallery = getProductGallery(product);
  const selectedImage = gallery[selectedImageIdx];
  const hasPromo = !!product.isPromo && product.promoPrice != null;
  const displayPrice = hasPromo ? product.promoPrice! : product.price;

  function handlePersonalize() {
    navigation.navigate("Customize", { product: product! });
  }

  function handleAddToCartWithoutCustomization() {
    if (!product) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }}>
      {selectedImage && (
        <View>
          <Image source={{ uri: selectedImage.url }} style={styles.mainImage} resizeMode="contain" />
          {gallery.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbRow}>
              {gallery.map((img, idx) => (
                <Pressable
                  key={img.url + idx}
                  onPress={() => setSelectedImageIdx(idx)}
                  style={[
                    styles.thumb,
                    { borderColor: idx === selectedImageIdx ? theme.brand : theme.border },
                  ]}
                >
                  <Image source={{ uri: img.url }} style={styles.thumbImage} resizeMode="cover" />
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      )}

      <View style={styles.body}>
        <Text style={[styles.category, { color: theme.textMuted }]}>
          {product.category || "Cadeau personnalisé"}
        </Text>
        <Text style={[styles.name, { color: theme.text }]}>{product.name}</Text>

        <View style={[styles.stockBadge, { backgroundColor: theme.success + "22" }]}>
          <Text style={[styles.stockText, { color: theme.success }]}>
            En stock ({product.stock} disponibles)
          </Text>
        </View>

        <View style={styles.priceRow}>
          <PriceTag product={product} />
          {hasPromo && (
            <View style={[styles.promoBadge, { backgroundColor: theme.brand }]}>
              <Text style={styles.promoText}>PROMO</Text>
            </View>
          )}
        </View>

        {!!product.models?.length && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.text }]}>
              Choisissez un modèle ({product.models.length})
            </Text>
            <View style={styles.chipsWrap}>
              {product.models.map((model, idx) => (
                <Pressable
                  key={model.id ?? idx}
                  onPress={() => setSelectedModelIdx(idx)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selectedModelIdx === idx ? theme.brand : theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: selectedModelIdx === idx ? "#FFF" : theme.text, fontSize: 12 }}>
                    {model.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {product.hasColorVariants && !!product.colorVariants?.length && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.text }]}>
              Couleur — {product.colorVariants[selectedColorIdx]?.name}
            </Text>
            <View style={styles.chipsWrap}>
              {product.colorVariants.map((variant, idx) => (
                <Pressable key={variant.name + idx} onPress={() => setSelectedColorIdx(idx)} style={styles.swatchWrap}>
                  <View
                    style={[
                      styles.swatch,
                      {
                        backgroundColor: variant.hexColor,
                        borderColor: selectedColorIdx === idx ? theme.brand : theme.border,
                      },
                    ]}
                  />
                  <Text style={{ fontSize: 10, color: selectedColorIdx === idx ? theme.brand : theme.textMuted }}>
                    {variant.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {!!product.description && (
          <Text style={[styles.description, { color: theme.textMuted }]}>{product.description}</Text>
        )}

        {!!product.personalizationPrompt && (
          <View style={[styles.promptBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.promptTitle, { color: theme.text }]}>Ajouter une personnalisation</Text>
            <Text style={[styles.promptHint, { color: theme.textMuted }]}>{product.personalizationPrompt}</Text>
            <TextInput
              value={personalizationNote}
              onChangeText={setPersonalizationNote}
              multiline
              maxLength={256}
              placeholder="Entrez votre personnalisation ici..."
              placeholderTextColor={theme.textMuted}
              style={[styles.promptInput, { color: theme.text, borderColor: theme.border }]}
            />
          </View>
        )}

        <View style={styles.quantityRow}>
          <View style={[styles.quantityControl, { borderColor: theme.border }]}>
            <Pressable onPress={() => setQuantity((q) => Math.max(1, q - 1))} style={styles.quantityBtn}>
              <Text style={{ color: theme.text, fontSize: 18 }}>−</Text>
            </Pressable>
            <Text style={{ color: theme.text, fontWeight: "700", paddingHorizontal: spacing.sm }}>{quantity}</Text>
            <Pressable onPress={() => setQuantity((q) => q + 1)} style={styles.quantityBtn}>
              <Text style={{ color: theme.text, fontSize: 18 }}>+</Text>
            </Pressable>
          </View>
          <Text style={{ color: theme.text, fontWeight: "800", fontSize: 16 }}>
            {(displayPrice * quantity).toFixed(2)} DT
          </Text>
        </View>

        {product.isCustomizable !== false ? (
          <>
            <Pressable onPress={handlePersonalize}>
              <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
                <Text style={styles.primaryLabel}>📤 Personnalisez votre cadeau</Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={handleAddToCartWithoutCustomization}
              style={[
                styles.secondaryBtn,
                { borderColor: added ? theme.success : theme.brand, backgroundColor: added ? theme.success + "22" : "transparent" },
              ]}
            >
              <Text style={{ color: added ? theme.success : theme.brand, fontWeight: "700" }}>
                {added ? "✓ Ajouté !" : "🛒 Ajouter sans personnalisation"}
              </Text>
            </Pressable>
          </>
        ) : (
          <Button
            title={added ? "Ajouté ✓" : "Ajouter au panier"}
            onPress={handleAddToCartWithoutCustomization}
          />
        )}

        <View style={[styles.deliveryBox, { backgroundColor: theme.surface }]}>
          <Text style={[styles.deliveryTitle, { color: theme.text }]}>🚚 Modalités de livraison</Text>
          <View style={styles.deliveryRow}>
            <Text style={{ color: theme.textMuted, fontSize: 13 }}>Livraison standard (3-5 jours)</Text>
            <Text style={{ color: theme.text, fontSize: 13, fontWeight: "600" }}>7.00 DT</Text>
          </View>
          <View style={styles.deliveryRow}>
            <Text style={{ color: theme.textMuted, fontSize: 13 }}>Livraison express (1-2 jours)</Text>
            <Text style={{ color: theme.text, fontSize: 13, fontWeight: "600" }}>15.00 DT</Text>
          </View>
          <Text style={[styles.deliveryFree, { color: theme.success }]}>
            ✓ Livraison gratuite dès 50 DT d'achat
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  mainImage: { width: "100%", aspectRatio: 1 },
  thumbRow: { flexGrow: 0, padding: spacing.sm },
  thumb: { width: 56, height: 56, borderRadius: radius.sm, borderWidth: 2, marginRight: spacing.sm, overflow: "hidden" },
  thumbImage: { width: "100%", height: "100%" },
  body: { padding: spacing.lg },
  category: { fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 },
  name: { fontSize: 22, fontWeight: "800", marginTop: 4, marginBottom: spacing.sm },
  stockBadge: { alignSelf: "flex-start", borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 4, marginBottom: spacing.sm },
  stockText: { fontSize: 12, fontWeight: "700" },
  priceRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.md },
  promoBadge: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  promoText: { color: "#FFFFFF", fontSize: 10, fontWeight: "800" },
  section: { marginBottom: spacing.md },
  sectionLabel: { fontSize: 13, fontWeight: "700", marginBottom: spacing.sm },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1 },
  swatchWrap: { alignItems: "center", gap: 4 },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 2 },
  description: { fontSize: 14, lineHeight: 20, marginBottom: spacing.md },
  promptBox: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  promptTitle: { fontSize: 13, fontWeight: "700", marginBottom: 4 },
  promptHint: { fontSize: 12, marginBottom: spacing.sm },
  promptInput: { borderWidth: 1, borderRadius: radius.sm, padding: spacing.sm, minHeight: 70, textAlignVertical: "top", fontSize: 14 },
  quantityRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  quantityControl: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: radius.md },
  quantityBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  primaryBtn: { paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center", marginBottom: spacing.sm },
  primaryLabel: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },
  secondaryBtn: { paddingVertical: spacing.md, borderRadius: radius.md, alignItems: "center", borderWidth: 2, marginBottom: spacing.md },
  deliveryBox: { borderRadius: radius.md, padding: spacing.md, gap: 6 },
  deliveryTitle: { fontSize: 13, fontWeight: "700", marginBottom: 4 },
  deliveryRow: { flexDirection: "row", justifyContent: "space-between" },
  deliveryFree: { fontSize: 12, fontWeight: "600", marginTop: 4 },
});
