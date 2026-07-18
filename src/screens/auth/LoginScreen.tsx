import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuthStackParamList } from "@/navigation/types";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import { isNonEmpty, isValidEmail } from "@/utils/validators";
import { spacing } from "@/constants/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const { theme } = useAppTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    const nextErrors: typeof errors = {};
    if (!isValidEmail(email)) nextErrors.email = "Adresse email invalide.";
    if (!isNonEmpty(password)) nextErrors.password = "Mot de passe requis.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit() {
    setApiError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err: any) {
      setApiError(err?.message ?? "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: theme.text }]}>Sawerly</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Connectez-vous pour personnaliser vos cadeaux
        </Text>

        <TextField
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          placeholder="vous@exemple.com"
        />
        <TextField
          label="Mot de passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          placeholder="••••••••"
        />

        {!!apiError && <Text style={[styles.apiError, { color: theme.danger }]}>{apiError}</Text>}

        <Button title="Se connecter" onPress={handleSubmit} loading={loading} />

        <View style={styles.footer}>
          <Text style={{ color: theme.textMuted }}>Pas encore de compte ? </Text>
          <Text style={{ color: theme.brand, fontWeight: "600" }} onPress={() => navigation.navigate("Register")}>
            S'inscrire
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.lg },
  title: { fontSize: 32, fontWeight: "800", textAlign: "center", marginBottom: spacing.xs },
  subtitle: { fontSize: 14, textAlign: "center", marginBottom: spacing.xl },
  apiError: { textAlign: "center", marginBottom: spacing.md },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: spacing.lg },
});
