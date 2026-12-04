# AGENT-PROMPT-LUCIO.md — Cahier des Charges Lucio Loan Financial

## 1. Identité de la Marque
- **Nom** : Lucio Loan Financial
- **Direction** : Marcelino Duig, Président-Directeur Général (PDG)
- **Positionnement** : Établissement de solutions de financement transparentes pour particuliers, indépendants et entreprises (prêt personnel, crédit immobilier, financement professionnel, rachat de crédits, financement équipement).
- **Ton éditorial** : Institutionnel, rassurant, précis, orienté transparence des taux et rapidité d'instruction.

## 2. Design System
- **Palette** :
  - Primaire (Navy Institutionnel) : `#0B1F3A` / `#16325C`
  - Accent (Or Financier) : `#C8922B` / `#E0B053`
  - Fond clair (Albâtre) : `#F8F6F1` & Blanc pur `#FFFFFF`
  - Texte principal : `#0F172A` / secondaire `#475569`
  - Statut succès / conformité : `#13734D`
- **Typographie** :
  - Titres : `Playfair Display` (autorité éditoriale et patrimoniale)
  - Corps & UI : `Plus Jakarta Sans` (lisibilité moderne)
  - Chiffres & Taux : `JetBrains Mono` / `tabular-nums`

## 3. Menu Validé & Arborescence des Pages
Toutes les pages suivantes doivent exister pour chacune des 7 langues (`fr`, `en`, `es`, `de`, `it`, `pt`, `nl`) :
1. **Accueil** (`/[lang]`) :
   - Hero institutionnel avec visuel de conseil (`hero-advisory.jpg`), CTA vers le simulateur et la demande.
   - Section plateforme digitale (`platform-showcase.jpg`).
   - Aperçu des solutions de financement.
   - Mot du PDG **Marcelino Duig** avec son portrait (`ceo-marcelino-duig.jpg`).
   - Section Témoignages clients avec portraits et avis rédigés pour : **Hector Spent**, **Manuella Bizon**, **Philippe Nikovic**, **Stanislas Beaudou**.
   - Engagements sécurité, transparence et rapidité.
2. **Solutions** (`/[lang]/solutions`) :
   - Prêt Personnel, Crédit Immobilier, Financement Entreprise, Rachat de Crédits, Crédit Équipement & Auto.
   - Fourchettes indicatives de montant, durée, TAEG indicatif et conditions d'éligibilité.
3. **Simulateur** (`/[lang]/simulateur`) :
   - Calculateur interactif en temps réel : type de prêt, montant, durée, taux indicatif.
   - Affichage mensualité, coût total du crédit, montant total dû, tableau d'amortissement détaillé et transfert vers la demande de prêt.
4. **Demande de Prêt** (`/[lang]/demande`) :
   - Formulaire multi-étapes structuré : Projet, Identité, Situation financière, Récapitulatif & Consentement.
   - Validation stricte et soumission sécurisée vers `/api/applications`.
5. **À Propos** (`/[lang]/a-propos`) :
   - Vision de Lucio Loan Financial, gouvernance avec **Marcelino Duig**, méthodologie d'octroi responsable, présence multilingue européenne.
6. **Contact & FAQ** (`/[lang]/contact`) :
   - Formulaire de contact sécurisé (`/api/contact`), coordonnées (avec placeholders consignés dans `VALIDATION.md`), FAQ détaillée.
7. **Mentions Légales & Confidentialité** (`/[lang]/legal`) :
   - Mentions légales, politique RGPD, avertissements sur l'engagement de crédit.

## 4. Langues (7 au total)
1. Français (`fr`) — langue source de référence
2. Anglais (`en`)
3. Espagnol (`es`)
4. Allemand (`de`)
5. Italien (`it`)
6. Portugais (`pt`)
7. Néerlandais (`nl`)

## 5. Livrables Attendus
- Code source complet, propre et testé.
- Assets organisés dans `assets/` et optimisés dans `public/`.
- Configuration GitHub (`.github/workflows/ci.yml`) et Vercel (`vercel.json`), sans déploiement en production sans accord explicite.
- Document `VALIDATION.md` recensant toutes les informations manquantes non bloquantes et les résultats de tests.
