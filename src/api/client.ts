import axios, { AxiosError } from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// expo-secure-store n'a pas d'implémentation web (Keychain/Keystore natifs uniquement).
// On retombe sur localStorage pour le web.
const tokenStorage = {
  async getItemAsync(key: string): Promise<string | null> {
    if (Platform.OS === "web") return localStorage.getItem(key);
    return SecureStore.getItemAsync(key);
  },
  async setItemAsync(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  async deleteItemAsync(key: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

// 10.0.2.2 est l'alias spécial de l'émulateur Android vers l'hôte ; web et iOS
// (simulateur ou tunnel same-machine) doivent utiliser localhost. app.json
// (extra.apiUrl) reste prioritaire pour les cas particuliers (ex: test sur
// téléphone physique via une IP réseau ou un tunnel dédié à l'API).
const DEFAULT_API_URL = Platform.select({
  android: "http://10.0.2.2:12345/api",
  default: "http://localhost:12345/api",
});

const API_URL: string =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? DEFAULT_API_URL;

// Racine du serveur (sans /api), pour résoudre les chemins d'images relatifs (/uploads/...).
export const MEDIA_BASE_URL = API_URL.replace(/\/api\/?$/, "");

export const TOKEN_KEY = "sawerly_auth_token";

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Attache automatiquement le JWT stocké (si présent) à chaque requête.
apiClient.interceptors.request.use(async (config) => {
  const token = await tokenStorage.getItemAsync(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalise les erreurs API pour un affichage cohérent dans l'UI.
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const message =
      error.response?.data?.message ??
      (error.request ? "Impossible de contacter le serveur." : error.message);
    return Promise.reject({ message, status: error.response?.status });
  }
);

export async function setAuthToken(token: string | null) {
  if (token) {
    await tokenStorage.setItemAsync(TOKEN_KEY, token);
  } else {
    await tokenStorage.deleteItemAsync(TOKEN_KEY);
  }
}

export async function getAuthToken() {
  return tokenStorage.getItemAsync(TOKEN_KEY);
}

export default apiClient;
