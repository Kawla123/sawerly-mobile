import React from "react";
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import Button from "@/components/Button";
import { radius, spacing } from "@/constants/theme";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { theme, isDark, toggle, useSystem, setUseSystem } = useAppTheme();

  async function handleLogout() {
    Alert.alert("Déconnexion", "Voulez-vous vraiment vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Déconnexion", style: "destructive", onPress: () => logout() },
    ]);
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.header, { color: theme.text }]}>Mon profil</Text>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Text style={{ color: theme.text, fontWeight: "700", fontSize: 16 }}>
          {user ? `${user.prenom} ${user.nom}` : ""}
        </Text>
        <Text style={{ color: theme.textMuted, marginTop: 2 }}>{user?.email}</Text>
        {!!user?.numTel && <Text style={{ color: theme.textMuted, marginTop: 2 }}>{user.numTel}</Text>}
      </View>

      <View style={[styles.loyaltyCard, { backgroundColor: theme.brand }]}>
        <Text style={styles.loyaltyLabel}>Programme de fidélité</Text>
        <Text style={styles.loyaltyPoints}>{user?.loyaltyPoints ?? 0} points</Text>
        <Text style={styles.loyaltyHint}>Les récompenses arrivent bientôt !</Text>
      </View>

      <Text style={[styles.section, { color: theme.text }]}>Préférences</Text>
      <View style={[styles.row, { borderColor: theme.border }]}>
        <Text style={{ color: theme.text }}>Suivre le thème du système</Text>
        <Switch value={useSystem} onValueChange={setUseSystem} />
      </View>
      {!useSystem && (
        <View style={[styles.row, { borderColor: theme.border }]}>
          <Text style={{ color: theme.text }}>Mode sombre</Text>
          <Switch value={isDark} onValueChange={toggle} />
        </View>
      )}

      <View style={{ marginTop: spacing.xl }}>
        <Button title="Se déconnecter" onPress={handleLogout} variant="danger" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  header: { fontSize: 24, fontWeight: "800", marginBottom: spacing.lg },
  card: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
  loyaltyCard: { borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.lg },
  loyaltyLabel: { color: "#FFFFFFCC", fontSize: 13, fontWeight: "600" },
  loyaltyPoints: { color: "#FFFFFF", fontSize: 28, fontWeight: "800", marginTop: 4 },
  loyaltyHint: { color: "#FFFFFFAA", fontSize: 12, marginTop: 4 },
  section: { fontSize: 15, fontWeight: "800", marginBottom: spacing.sm },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
