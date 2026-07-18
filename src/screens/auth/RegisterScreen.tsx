import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { AuthStackParamList } from "@/navigation/types";
import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/context/ThemeContext";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import { isNonEmpty, isValidEmail, isValidPassword, isValidPhone } from "@/utils/validators";
import { spacing } from "@/constants/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const { theme } = useAppTheme();
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [adresse, setAdresse] = useState("");
  const [numTel, setNumTel] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    const nextErrors: Record<string, string> = {};
    if (!isNonEmpty(nom)) nextErrors.nom = "Nom requis.";
    if (!isNonEmpty(prenom)) nextErrors.prenom = "Prénom requis.";
    if (!isValidEmail(email)) nextErrors.email = "Adresse email invalide.";
    if (!isNonEmpty(adresse)) nextErrors.adresse = "Adresse requise.";
    if (!isValidPhone(numTel)) nextErrors.numTel = "Numéro de téléphone invalide.";
    if (!isValidPassword(password)) nextErrors.password = "8 caractères minimum, avec au moins 1 chiffre.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit() {
    setApiError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await register({
        nom: nom.trim(),
        prenom: prenom.trim(),
        email: email.trim(),
        password,
        adresse: adresse.trim(),
        numTel: numTel.trim(),
      });
    } catch (err: any) {
      setApiError(err?.message ?? "Inscription impossible.");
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
        <Text style={[styles.title, { color: theme.text }]}>Créer un compte</Text>

        <TextField label="Nom" value={nom} onChangeText={setNom} error={errors.nom} />
        <TextField label="Prénom" value={prenom} onChangeText={setPrenom} error={errors.prenom} />
        <TextField
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
        />
        <TextField
          label="Mot de passe"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          error={errors.password}
        />
        <TextField label="Adresse" value={adresse} onChangeText={setAdresse} error={errors.adresse} />
        <TextField
          label="Numéro de téléphone"
          keyboardType="phone-pad"
          value={numTel}
          onChangeText={setNumTel}
          error={errors.numTel}
        />

        {!!apiError && <Text style={[styles.apiError, { color: theme.danger }]}>{apiError}</Text>}

        <Button title="S'inscrire" onPress={handleSubmit} loading={loading} />

        <View style={styles.footer}>
          <Text style={{ color: theme.textMuted }}>Déjà un compte ? </Text>
          <Text style={{ color: theme.brand, fontWeight: "600" }} onPress={() => navigation.navigate("Login")}>
            Se connecter
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.lg },
  title: { fontSize: 26, fontWeight: "800", textAlign: "center", marginBottom: spacing.xl },
  apiError: { textAlign: "center", marginBottom: spacing.md },
  footer: { flexDirection: "row", justifyContent: "center", marginTop: spacing.lg },
});
