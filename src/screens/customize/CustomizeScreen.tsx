import React, { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { captureRef } from "react-native-view-shot";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/types";
import { useAppTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import Button from "@/components/Button";
import { MOCKUP_BACKGROUNDS, MOCKUP_PRINT_AREA } from "@/constants/mockups";
import { spacing } from "@/constants/theme";
import type { CustomizationLayer, MockupTemplateId } from "@/types";
import DraggablePhotoLayer, { DraggablePhotoLayerRef, PhotoTransform } from "./DraggablePhotoLayer";
import DraggableTextLayer, { DraggableTextLayerRef, TextPosition } from "./DraggableTextLayer";

type Props = NativeStackScreenProps<RootStackParamList, "Customize">;

const CANVAS_SIZE = Math.min(Dimensions.get("window").width - spacing.lg * 2, 340);
const TEXT_COLORS = ["#111114", "#FFFFFF", "#EF4444", "#2563EB", "#22C55E", "#F59E0B"];

export default function CustomizeScreen({ route, navigation }: Props) {
  const { product } = route.params;
  const { theme } = useAppTheme();
  const { addItem } = useCart();

  const template: MockupTemplateId = product.mockupTemplate ?? "mug";
  const background = MOCKUP_BACKGROUNDS[template];
  const printArea = MOCKUP_PRINT_AREA[template];

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [textColor, setTextColor] = useState(TEXT_COLORS[0]);
  const [quantity, setQuantity] = useState(1);
  const [saving, setSaving] = useState(false);

  const canvasRef = useRef<View>(null);
  const photoLayerRef = useRef<DraggablePhotoLayerRef>(null);
  const textLayerRef = useRef<DraggableTextLayerRef>(null);

  const photoTransformRef = useRef<PhotoTransform>({
    x: 0,
    y: 0,
    scale: 1,
    rotation: 0,
  });
  const textPositionRef = useRef<TextPosition>({ x: 0, y: 0 });

  async function handlePickPhoto(fromCamera: boolean) {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission requise", "Sawerly a besoin de cet accès pour personnaliser votre cadeau.");
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.9 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.9, mediaTypes: ImagePicker.MediaTypeOptions.Images });

    if (!result.canceled && result.assets?.[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleAddToCart() {
    if (!photoUri) {
      Alert.alert("Photo manquante", "Ajoutez une photo pour personnaliser ce produit.");
      return;
    }
    setSaving(true);
    try {
      // Capture le rendu final visible (photo + texte superposés sur le mockup),
      // équivalent mobile de la capture html2canvas utilisée sur le site web.
      // Cela permet à l'admin d'imprimer sans deviner le placement choisi par le client.
      const renderedPreviewUri = await captureRef(canvasRef, { format: "jpg", quality: 0.9 });

      const customization: CustomizationLayer = {
        photoUri,
        photoTransform: photoLayerRef.current?.getTransform() ?? photoTransformRef.current,
        text: text
          ? {
              value: text,
              color: textColor,
              fontSize: 22,
              x: textLayerRef.current?.getPosition().x ?? 0,
              y: textLayerRef.current?.getPosition().y ?? 0,
            }
          : undefined,
        renderedPreviewUri,
      };

      addItem(product, quantity, customization);
      Alert.alert("Ajouté au panier", "Votre création personnalisée a été ajoutée au panier.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      Alert.alert("Erreur", "Impossible de générer l'aperçu final. Réessayez.");
    } finally {
      setSaving(false);
    }
  }

  const photoSize = CANVAS_SIZE * printArea.width;

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>{product.name}</Text>
      <Text style={[styles.hint, { color: theme.textMuted }]}>
        Glissez, pincez et pivotez votre photo pour l'ajuster. L'aperçu ci-dessous représente le rendu final imprimé.
      </Text>

      <View
        ref={canvasRef}
        collapsable={false}
        style={[styles.canvas, { width: CANVAS_SIZE, height: CANVAS_SIZE }]}
      >
        <Image source={{ uri: background }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
        {photoUri && (
          <DraggablePhotoLayer
            ref={photoLayerRef}
            uri={photoUri}
            size={photoSize}
            initial={{ x: (CANVAS_SIZE - photoSize) / 2, y: (CANVAS_SIZE - photoSize) / 2, scale: 1, rotation: 0 }}
            onTransformChange={(t) => (photoTransformRef.current = t)}
          />
        )}
        <DraggableTextLayer
          ref={textLayerRef}
          value={text}
          color={textColor}
          fontSize={22}
          initial={{ x: CANVAS_SIZE / 2 - 40, y: CANVAS_SIZE - 60 }}
          onPositionChange={(p) => (textPositionRef.current = p)}
        />
      </View>

      <View style={styles.actionsRow}>
        <View style={{ flex: 1 }}>
          <Button title="📷 Photo" onPress={() => handlePickPhoto(true)} variant="secondary" />
        </View>
        <View style={{ flex: 1 }}>
          <Button title="🖼️ Galerie" onPress={() => handlePickPhoto(false)} variant="secondary" />
        </View>
      </View>

      <Text style={[styles.label, { color: theme.textMuted }]}>Texte (optionnel)</Text>
      <TextInput
        placeholder="Ex: Joyeux anniversaire !"
        placeholderTextColor={theme.textMuted}
        value={text}
        onChangeText={setText}
        style={[styles.textInput, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
      />

      {!!text && (
        <View style={styles.colorsRow}>
          {TEXT_COLORS.map((color) => (
            <View
              key={color}
              onTouchEnd={() => setTextColor(color)}
              style={[
                styles.colorDot,
                { backgroundColor: color, borderColor: textColor === color ? theme.brand : "transparent" },
              ]}
            />
          ))}
        </View>
      )}

      <View style={styles.quantityRow}>
        <Text style={[styles.label, { color: theme.textMuted }]}>Quantité</Text>
        <View style={styles.quantityControls}>
          <Text
            style={[styles.qtyButton, { color: theme.text, borderColor: theme.border }]}
            onPress={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            −
          </Text>
          <Text style={[styles.qtyValue, { color: theme.text }]}>{quantity}</Text>
          <Text
            style={[styles.qtyButton, { color: theme.text, borderColor: theme.border }]}
            onPress={() => setQuantity((q) => q + 1)}
          >
            +
          </Text>
        </View>
      </View>

      <Button title="Ajouter au panier" onPress={handleAddToCart} loading={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, alignItems: "center" },
  title: { fontSize: 20, fontWeight: "800", marginBottom: spacing.xs, alignSelf: "flex-start" },
  hint: { fontSize: 13, marginBottom: spacing.md, alignSelf: "flex-start" },
  canvas: { borderRadius: 16, overflow: "hidden", marginBottom: spacing.lg },
  actionsRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md, width: "100%" },
  label: { fontSize: 13, fontWeight: "600", marginBottom: spacing.xs, alignSelf: "flex-start" },
  textInput: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    marginBottom: spacing.md,
  },
  colorsRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md, alignSelf: "flex-start" },
  colorDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2 },
  quantityRow: { width: "100%", marginBottom: spacing.lg },
  quantityControls: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  qtyButton: { fontSize: 22, borderWidth: 1, width: 36, height: 36, textAlign: "center", borderRadius: 8 },
  qtyValue: { fontSize: 16, fontWeight: "700", minWidth: 24, textAlign: "center" },
});
