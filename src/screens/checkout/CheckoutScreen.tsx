import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/types";
import { useAppTheme } from "@/context/ThemeContext";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { createOrder } from "@/api/orders";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import { formatCurrency } from "@/utils/currency";
import { isNonEmpty } from "@/utils/validators";
import { radius, spacing } from "@/constants/theme";
import type { PaymentMethod } from "@/types";

type Props = NativeStackScreenProps<RootStackParamList, "Checkout">;

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; description: string; disabled?: boolean }[] = [
  { id: "cod", label: "Paiement à la livraison", description: "Payez en espèces à la réception de votre colis." },
  { id: "virement", label: "Virement bancaire", description: "Les coordonnées bancaires vous seront envoyées par email." },
  { id: "flouci", label: "Flouci (bientôt disponible)", description: "Paiement en ligne — intégration en cours.", disabled: true },
];

export default function CheckoutScreen({ navigation }: Props) {
  const { theme } = useAppTheme();
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user ? `${user.prenom} ${user.nom}` : "");
  const [phone, setPhone] = useState(user?.numTel ?? "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const next: Record<string, string> = {};
    if (!isNonEmpty(fullName)) next.fullName = "Nom requis.";
    if (!isNonEmpty(phone)) next.phone = "Téléphone requis.";
    if (!isNonEmpty(address)) next.address = "Adresse requise.";
    if (!isNonEmpty(city)) next.city = "Ville requise.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit() {
    if (!validate()) return;
    if (items.length === 0) {
      Alert.alert("Panier vide", "Ajoutez au moins un produit avant de commander.");
      return;
    }
    setSubmitting(true);
    try {
      await createOrder({
        items,
        paymentMethod,
        shippingAddress: { fullName, phone, address, city, postalCode: postalCode || undefined },
      });
      clearCart();
      Alert.alert(
        "Commande confirmée",
        "Votre commande a été enregistrée. Un email de confirmation vous a été envoyé.",
        [{ text: "OK", onPress: () => navigation.navigate("Main", { screen: "OrdersTab" }) }]
      );
    } catch (err: any) {
      Alert.alert("Erreur", err?.message ?? "Impossible de finaliser la commande.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.section, { color: theme.text }]}>Adresse de livraison</Text>
      <TextField label="Nom complet" value={fullName} onChangeText={setFullName} error={errors.fullName} />
      <TextField label="Téléphone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} error={errors.phone} />
      <TextField label="Adresse" value={address} onChangeText={setAddress} error={errors.address} />
      <View style={styles.rowFields}>
        <View style={{ flex: 1 }}>
          <TextField label="Ville" value={city} onChangeText={setCity} error={errors.city} />
        </View>
        <View style={{ flex: 1 }}>
          <TextField label="Code postal" keyboardType="number-pad" value={postalCode} onChangeText={setPostalCode} />
        </View>
      </View>

      <Text style={[styles.section, { color: theme.text }]}>Mode de paiement</Text>
      {PAYMENT_OPTIONS.map((option) => (
        <Pressable
          key={option.id}
          disabled={option.disabled}
          onPress={() => setPaymentMethod(option.id)}
          style={[
            styles.paymentOption,
            {
              borderColor: paymentMethod === option.id ? theme.brand : theme.border,
              backgroundColor: theme.card,
              opacity: option.disabled ? 0.5 : 1,
            },
          ]}
        >
          <Text style={{ color: theme.text, fontWeight: "700" }}>{option.label}</Text>
          <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>{option.description}</Text>
        </Pressable>
      ))}

      <View style={styles.totalRow}>
        <Text style={{ color: theme.textMuted }}>Total à payer</Text>
        <Text style={[styles.total, { color: theme.text }]}>{formatCurrency(totalPrice)}</Text>
      </View>

      <Button title="Confirmer la commande" onPress={handleSubmit} loading={submitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg },
  section: { fontSize: 16, fontWeight: "800", marginTop: spacing.md, marginBottom: spacing.sm },
  rowFields: { flexDirection: "row", gap: spacing.md },
  paymentOption: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: spacing.lg },
  total: { fontSize: 20, fontWeight: "800" },
});
