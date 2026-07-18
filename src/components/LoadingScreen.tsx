import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useAppTheme } from "@/context/ThemeContext";

export default function LoadingScreen() {
  const { theme } = useAppTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ActivityIndicator size="large" color={theme.brand} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
});
