# AGENTS.md — Lucio Loan Financial

## 1. Mission & Contexte
Site institutionnel et plateforme de simulation/demande de financement pour **Lucio Loan Financial**, dirigée par **Marcelino Duig (PDG)**.
Langue principale : **Français (`fr`)**, déclinée en **6 autres langues** : Anglais (`en`), Espagnol (`es`), Allemand (`de`), Italien (`it`), Portugais (`pt`), Néerlandais (`nl`).

## 2. Architecture Technique
- **Framework** : Next.js (App Router, TypeScript strict)
- **Styles** : Tailwind CSS + Design Tokens CSS (`src/app/globals.css`)
- **Validation** : `zod` côté client et côté serveur (`/api/applications`, `/api/contact`)
- **Tests** : `vitest` (logique financière, validation, complétude i18n, sécurité) + vérification build Next.js et rendu HTTP
- **Déploiement cible** : GitHub + Vercel (ne jamais déployer en production sans validation explicite)

## 3. Règles strictes sur les ressources et contenus
1. Les fichiers originaux dans `dossier du site/` restent intacts comme archive source.
2. Les ressources exploitées sont copiées avec des noms sémantiques dans `assets/` et `public/images/`.
3. **Interdiction absolue** d'afficher les noms de fichiers images bruts (`Accueil.jpg`, `logo du site.jpg`, `Témoignage _Hector Spent.jpg`, etc.) dans l'interface utilisateur, les légendes ou les attributs `alt`.
4. **Personnalités & Témoignages** :
   - PDG : **Marcelino Duig**
   - Témoignages vérifiés à afficher avec des citations professionnelles : **Hector Spent**, **Manuella Bizon**, **Philippe Nikovic**, **Stanislas Beaudou**.
5. **Logo & Favicon** : issus de `logo du site.jpg`, intégrés dans l'en-tête, le pied de page et comme favicon/icône d'application.

## 4. Règles i18n (7 langues)
- Toutes les routes publiques sont préfixées par `/{locale}` (`fr`, `en`, `es`, `de`, `it`, `pt`, `nl`).
- Aucune chaîne de texte visible ne doit être codée en dur dans les composants UI : tout passe par `src/i18n/dictionaries/`.
- Chaque dictionnaire doit contenir exactement les mêmes clés que `fr.ts` (vérifié par test automatisé).
- Les balises `hreflang`, `<html lang="...">`, `sitemap.xml` et les métadonnées SEO doivent refléter les 7 langues.

## 5. Règles de Sécurité & Conformité
- En-têtes HTTP stricts configurés dans `next.config.ts` et `vercel.json` (`CSP`, `HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Validation serveur obligatoire avec `zod`, champ honeypot anti-bot, limitation de débit (rate limiting) sur les API routes, assainissement des entrées.
- Aucun secret ni clé API en dur dans le code.
- Mentions légales et avertissement crédit réglementaire présents sur les pages et formulaires concernés.
- En l'absence de données légales définitives (RCS, ORIAS, adresse, téléphone, email officiel), utiliser des valeurs clairement balisées comme placeholders et les consigner dans `VALIDATION.md`.

## 6. Commandes de vérification
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`
