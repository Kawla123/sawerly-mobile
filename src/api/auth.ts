import apiClient from "./client";
import type { AuthResponse, User } from "@/types";

// Le backend enveloppe systématiquement ses réponses dans { success, data, message }.
interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface AuthTokenData {
  _id: string;
  name: string;
  email: string;
  role: "client" | "admin";
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  adresse: string;
  numTel: string;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiEnvelope<AuthTokenData>>("/auth/login", payload);
  return { token: data.data!.token };
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<ApiEnvelope<AuthTokenData>>("/auth/register", payload);
  return { token: data.data!.token };
}

// /auth/me renvoie le profil complet (nom, prenom, adresse, numTel, loyaltyPoints...),
// contrairement à /auth/login et /auth/register qui ne renvoient que le token + un résumé.
export async function fetchMe(): Promise<User> {
  const { data } = await apiClient.get<ApiEnvelope<User>>("/auth/me");
  return data.data!;
}
