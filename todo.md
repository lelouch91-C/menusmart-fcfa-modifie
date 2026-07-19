# MenuSmart - Project TODO

## Phase 1: Database & Schema
- [x] Modéliser les tables Drizzle (users, restaurants, categories, products, options, orders, subscriptions, payments, admin_logs)
- [x] Générer migrations Drizzle
- [x] Appliquer migrations SQL

## Phase 2: Backend Development
- [x] Implémenter authentification JWT avec refresh tokens (via Manus OAuth)
- [x] Créer endpoints CRUD pour restaurants
- [x] Créer endpoints CRUD pour catégories
- [x] Créer endpoints CRUD pour produits
- [x] Créer endpoints CRUD pour options produits
- [x] Implémenter endpoints statistiques (visites, scans, revenus)
- [x] Implémenter endpoints commandes
- [x] Implémenter endpoints abonnements
- [x] Implémenter endpoints administration
- [x] Ajouter validation et sécurité (Zod validation, protectedProcedure)

## Phase 3: Frontend - Site Vitrine
- [x] Créer layout vitrine avec navigation principale
- [x] Page Accueil avec hero section et CTA
- [x] Page Présentation des fonctionnalités
- [x] Page Tarifs (Gratuit, Premium, Business - mensuel/annuel)
- [x] Section Témoignages
- [x] Section FAQ
- [x] Page Contact avec formulaire
- [x] Ajouter animations Framer Motion
- [ ] Optimiser SEO (meta tags, sitemap, robots.txt)
- [x] Responsive design (mobile, tablette, desktop)

## Phase 4: Frontend - Authentification
- [x] Page Inscription restaurant
- [x] Page Connexion
- [ ] Page Mot de passe oublié
- [ ] Confirmation email
- [ ] Gestion du profil utilisateur
- [ ] Déconnexion

## Phase 5: Frontend - Dashboard Restaurant
- [ ] Créer layout dashboard avec sidebar
- [ ] Widget statistiques (visites, scans QR, commandes)
- [ ] Graphiques dynamiques (Recharts)
- [ ] Filtres par jour, semaine, mois, année
- [ ] Widget produits populaires
- [ ] Widget chiffre d'affaires
- [ ] Widget dernières commandes

## Phase 6: Frontend - Gestion Restaurant
- [ ] Formulaire édition profil restaurant
- [ ] Upload logo
- [ ] Gestion réseaux sociaux (WhatsApp, Facebook, Instagram)
- [ ] Gestion horaires d'ouverture
- [ ] Intégration Google Maps pour localisation
- [ ] Personnalisation couleurs thème
- [ ] Upload bannière

## Phase 7: Frontend - Gestion Catégories & Produits
- [ ] Page liste catégories avec CRUD
- [ ] Tri et ordre des catégories
- [ ] Activation/désactivation catégories
- [ ] Page liste produits avec CRUD
- [ ] Formulaire création/édition produit
- [ ] Upload photos produits (Cloudinary)
- [ ] Gestion badges (Nouveau, Populaire, Épuisé)
- [ ] Gestion ingrédients et allergènes
- [ ] Gestion calories et temps de préparation
- [ ] Gestion prix et prix promotionnel

## Phase 8: Frontend - Menu Public & QR Code
- [ ] Page menu public accessible via QR Code
- [ ] Recherche produits
- [ ] Filtres par catégorie
- [ ] Affichage produits populaires
- [ ] Affichage promotions
- [ ] Mode sombre/clair
- [ ] Design responsive (mobile-first)
- [ ] Animations fluides
- [ ] Génération QR Code automatique
- [ ] Export QR Code en SVG
- [ ] Export QR Code en PNG
- [ ] Export QR Code en PDF
- [ ] Bouton télécharger/imprimer QR Code

## Phase 9: Frontend - Système de Commandes
- [ ] Panier client avec gestion quantités
- [ ] Sélection options produits
- [ ] Calcul prix total avec promotions
- [ ] Commande via WhatsApp
- [ ] Commande sur place
- [ ] Commande à emporter
- [ ] Commande en livraison
- [ ] Validation commande
- [ ] Confirmation commande

## Phase 10: Frontend - Admin Panel
- [ ] Page gestion restaurants
- [ ] Page gestion utilisateurs
- [ ] Page gestion abonnements
- [ ] Page gestion paiements
- [ ] Page statistiques globales
- [ ] Page logs système
- [ ] Filtres et recherche
- [ ] Actions bulk

## Phase 11: Fonctionnalités Spécifiques
- [ ] Intégration Cloudinary pour images
- [ ] Notifications temps réel (nouvelle commande, produit épuisé)
- [ ] PWA (installation Android, offline, cache)
- [ ] Préparation intégration paiements (MTN, Orange Money, Stripe)
- [ ] Tests unitaires (Vitest)

## Phase 12: Finalisation
- [ ] README complet avec instructions
- [ ] Scripts d'installation
- [ ] Scripts de production
- [ ] Configuration Docker & Docker Compose
- [ ] Fichier .env.example
- [ ] Tests de fonctionnement
- [ ] Optimisation performance (Lighthouse >95)
- [ ] Vérification responsive (desktop, tablette, mobile)
- [ ] Checkpoint final et livraison
