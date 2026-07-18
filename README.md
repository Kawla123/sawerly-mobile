# Sawerly Mobile (client)

Application mobile React Native (Expo, TypeScript) reproduisant les fonctionnalités **côté client** du site web Sawerly. Elle **ne réimplémente pas l'admin** : l'interface d'administration web existante reste la seule source de gestion des produits, catégories et commandes.

## Synchronisation avec l'admin web — aucune action requise

L'app mobile ne stocke aucune donnée métier en dur : elle consomme la même API REST Express/MongoDB que le site web.

- **Catalogue** : `CatalogScreen` appelle `GET /api/products` à chaque ouverture de l'onglet et via pull-to-refresh. Un produit créé, modifié, mis en promo ou supprimé depuis l'admin web apparaît donc automatiquement au prochain chargement — sans redéploiement mobile.
- **Commandes** : `OrdersScreen` recharge `GET /api/orders` à chaque retour sur l'écran (`useFocusEffect`), donc un changement de statut fait depuis l'admin ("confirmée" → "expédiée" → "livrée") est visible côté client dès son prochain passage sur l'onglet Commandes.
- **Profil / fidélité** : `GET /api/auth/me` est rappelé après chaque connexion et peut être rafraîchi (`refreshMe`) si les points de fidélité sont modifiés côté admin.

Aucun cache local persistant n'est utilisé pour ces données (seuls le panier et le token JWT sont persistés localement), donc il n'y a pas de risque de désynchronisation durable.

Si un besoin de mise à jour "temps réel" (sans attendre un refresh manuel) apparaît plus tard — ex. notifier le client dès que l'admin marque sa commande "expédiée" — la solution recommandée est d'ajouter des notifications push (Expo Notifications) déclenchées par le backend, plutôt que de faire du polling permanent.

## Prérequis

- Node.js 18+
- Expo CLI (`npx expo` — pas d'installation globale requise)
- Le backend Sawerly existant lancé (voir README du repo principal), accessible depuis le téléphone/émulateur

## Installation

```bash
cd sawerly-mobile
npm install
```

Configurer l'URL de l'API dans `app.json` (`expo.extra.apiUrl`) :

- Émulateur Android : `http://10.0.2.2:12345/api`
- Simulateur iOS : `http://localhost:12345/api`
- Appareil physique : `http://<IP_LOCALE_DE_VOTRE_MACHINE>:12345/api`

## Lancer l'application

```bash
npx expo start
```

Scanner le QR code avec l'app Expo Go (Android/iOS), ou appuyer sur `a` / `i` pour un émulateur/simulateur.

## Vérification des types

```bash
npm run typecheck
```

## Ce qui est implémenté (Phase 1 — MVP client)

- Authentification (login/register, session JWT persistante via `expo-secure-store`).
- Catalogue avec recherche, filtre par catégorie, tri, médias image/vidéo (autoplay).
- Éditeur de personnalisation en direct : photo (caméra ou galerie), positionnement/zoom/rotation par gestes, texte personnalisable, aperçu superposé sur mockup produit, capture du rendu final (`react-native-view-shot`, équivalent mobile de html2canvas) envoyée avec la commande.
- Panier persistant (`AsyncStorage`), quantités modifiables.
- Commande : adresse de livraison, paiement à la livraison ou virement (Flouci affiché en "bientôt disponible", prêt à activer dès que l'intégration web sera finalisée).
- Historique et détail de commande avec statut, photo originale + rendu final par article.
- Profil utilisateur, affichage des points de fidélité.
- Mode sombre (suit le système ou réglage manuel).
- Chatbot : stub d'assistance, monté uniquement sur les écrans principaux (catalogue/panier/commandes/profil) et absent des écrans Personnalisation/Paiement — reproduit le masquage automatique du site web.

## Non implémenté volontairement

- **Espace admin** : géré exclusivement par l'admin web existant, à la demande explicite du client. Un simple pense-bête est laissé dans `src/screens/admin/README.md` au cas où un besoin mobile admin émergerait plus tard, mais rien n'est câblé dans la navigation.
- Paiement Flouci réel (webview/SDK) : option visible mais désactivée, à activer une fois l'intégration web confirmée.
- Notifications push, multi-langues, reviews produits : voir la roadmap du document d'analyse (`Sawerly-Mobile-Analyse-et-Plan.md`).

## Structure

```
src/
├── api/            # Appels REST (auth, products, orders) — même contrat que le web
├── components/     # UI réutilisable (ProductCard, MediaCarousel, StatusBadge...)
├── constants/      # Thème clair/sombre, mockups de l'éditeur
├── context/        # AuthContext, CartContext, ThemeContext
├── hooks/          # useProducts...
├── navigation/     # RootNavigator, AuthStack, MainTabs
├── screens/        # auth, catalog, customize, cart, checkout, orders, profile
├── types/          # Types partagés (Product, Order, User, CustomizationLayer...)
└── utils/          # currency, validators
```

## Note sur les types API

Le README du projet web ne détaillait pas les schémas exacts des modèles Mongoose. Les types dans `src/types/index.ts` et le mapping dans `src/api/orders.ts` (`toApiPayload`) sont des hypothèses raisonnables déduites des fonctionnalités décrites. Si les vrais schémas backend diffèrent (noms de champs, structure de `shippingAddress`, etc.), ajuster ces deux fichiers en priorité — le reste de l'app (UI, navigation, contexts) n'a pas besoin de changer.
