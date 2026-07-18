# Espace admin — Phase 2

Non implémenté dans le MVP client (Phase 1) livré. À construire dans une itération suivante :

- Dashboard statistiques (réutiliser `victory-native` ou `react-native-svg-charts` comme équivalent mobile de Recharts).
- CRUD produits (upload média vers Cloudinary via `expo-image-picker` + `/api/products/upload-image`).
- Gestion commandes (changement de statut, notes internes, téléchargement photo originale + rendu final).
- Gestion clients.

Recommandation : soit une section protégée par rôle (`user.role === "admin"`) dans la même app, soit une app Expo séparée partageant `src/api` et `src/types` — à trancher selon si les administrateurs utilisent aussi l'app mobile sur le terrain ou seulement le back-office web existant.
