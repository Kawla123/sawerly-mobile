import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme } from "@/context/ThemeContext";
import { brandGradient, radius, spacing } from "@/constants/theme";

// Chatbot d'assistance contextuel — stub Phase 2. Volontairement placé
// uniquement dans MainTabs (catalogue/panier/commandes/profil) et jamais
// monté sur Customize/Checkout, reproduisant le masquage automatique du
// chatbot sur les écrans d'édition/paiement du site web.
export default function ChatbotFab() {
  const { theme } = useAppTheme();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={styles.fabWrapper}>
        <LinearGradient
          colors={brandGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fab}
        >
          <Text style={styles.fabIcon}>💬</Text>
        </LinearGradient>
      </Pressable>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <View style={[styles.sheet, { backgroundColor: theme.card }]}>
            <Text style={[styles.title, { color: theme.text }]}>Assistant Sawerly</Text>
            <Text style={{ color: theme.textMuted, marginBottom: spacing.lg }}>
              Le chatbot d'aide sera branché sur le même backend que le site web (Phase 2 de la
              roadmap). Pour l'instant, contactez-nous directement pour toute question.
            </Text>
            <Pressable onPress={() => setOpen(false)} style={[styles.closeBtn, { backgroundColor: theme.surface }]}>
              <Text style={{ color: theme.text, fontWeight: "700" }}>Fermer</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fabWrapper: {
    position: "absolute",
    bottom: 90,
    right: spacing.lg,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  fab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  fabIcon: { fontSize: 22 },
  overlay: { flex: 1, backgroundColor: "#00000066", justifyContent: "flex-end" },
  sheet: { padding: spacing.lg, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  title: { fontSize: 18, fontWeight: "800", marginBottom: spacing.sm },
  closeBtn: { padding: spacing.md, borderRadius: radius.md, alignItems: "center" },
});
