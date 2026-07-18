import React from "react";
import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { brandGradient, radius, spacing } from "@/constants/theme";

interface HeroBannerProps {
  onPrimaryPress: () => void;
  onSecondaryPress: () => void;
}

// Reprend la bannière par défaut du site web (config/heroEvents.ts, événement "default").
export default function HeroBanner({ onPrimaryPress, onSecondaryPress }: HeroBannerProps) {
  return (
    <ImageBackground
      source={require("../../assets/images/hero.jpg")}
      style={styles.container}
      imageStyle={styles.image}
    >
      <LinearGradient
        colors={["rgba(0,0,0,0.6)", "rgba(0,0,0,0.25)", "rgba(0,0,0,0.05)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.content}>
        <Text style={styles.title}>
          Vos Souvenirs, <Text style={styles.titleAccent}>Nos Créations</Text>
        </Text>
        <Text style={styles.subtitle}>
          Transformez vos moments précieux en cadeaux inoubliables. Des produits personnalisés de
          qualité, livrés avec amour.
        </Text>
        <View style={styles.actions}>
          <Pressable onPress={onPrimaryPress}>
            <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primaryBtn}>
              <Text style={styles.primaryLabel}>Découvrir nos produits</Text>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={onSecondaryPress} style={styles.secondaryBtn}>
            <Text style={styles.secondaryLabel}>Voir les offres</Text>
          </Pressable>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { height: 320, justifyContent: "flex-end" },
  image: { resizeMode: "cover" },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { fontSize: 28, fontWeight: "800", color: "#FFFFFF", lineHeight: 34 },
  titleAccent: { color: "#F9A8D4" },
  subtitle: { color: "#FFFFFFDD", fontSize: 14, marginTop: spacing.sm, lineHeight: 20 },
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.lg, flexWrap: "wrap" },
  primaryBtn: { paddingVertical: 12, paddingHorizontal: spacing.lg, borderRadius: radius.pill },
  primaryLabel: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  secondaryBtn: {
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#FFFFFF66",
    backgroundColor: "#FFFFFF22",
  },
  secondaryLabel: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
});
