# AlternanceMatch

Assistant intelligent pour aider les étudiants à analyser l'adéquation entre leur CV et des offres d'alternance, identifier leurs axes d'amélioration et rédiger des lettres de motivation personnalisées.

> **Note importante :** AlternanceMatch est un outil d'aide à la décision et à la préparation de candidature. Le score de compatibilité est strictement indicatif et ne doit jamais être utilisé pour sélectionner ou éliminer automatiquement un candidat.

---

## Membres de l'équipe

Projet réalisé dans un cadre universitaire par :

- **[À compléter — Membre 1]** — Rôle : [ex. Architecture & Intégration Gemini]
- **[À compléter — Membre 2]** — Rôle : [ex. Extraction PDF, Schémas Zod & API]
- **[À compléter — Membre 3]** — Rôle : [ex. Interface SaaS & Tests]

---

## Problème utilisateur et objectifs

### Problème

Un étudiant en recherche d'alternance consulte de nombreuses annonces sans toujours savoir lesquelles correspondent réellement à son parcours, ni quelles compétences mettre en avant ou renforcer avant de postuler.

### Objectifs

- Centraliser le CV de l'étudiant (import PDF + vérification/édition manuelle).
- Enregistrer et structurer des offres d'alternance (saisie manuelle ou préremplissage IA).
- Comparer objectivement le CV et l'offre via Google Gemini.
- Fournir un score indicatif expliqué, des points forts justifiés par le CV, des écarts vis-à-vis de l'offre et des recommandations concrètes.
- Générer une lettre de motivation personnalisée, modifiable, copiable et exportable en PDF.

---

## Fonctionnalités

1. **Import et structuration du CV (`/profile`)** :
   - Validation du format (`.pdf`, signature `%PDF-`) et de la taille (max 5 Mo).
   - Extraction du texte côté serveur avec `unpdf`.
   - Structuration via Gemini selon `cvSchema` (Zod), avec relecture et correction manuelle complète.
2. **Gestion des offres d'alternance (`/offers`)** :
   - Formulaire manuel complet validé par `offerSchema`.
   - Option de préremplissage par Gemini à partir du texte brut d'une annonce.
3. **Matching IA streamé avec Tool Calling (`/analysis` et `/results`)** :
   - Appel réel aux outils serveur `getCandidateProfile` et `getOfferDetails`.
   - Streaming progressif d'une sortie structurée Zod (`matchingSchema`).
4. **Lettre de motivation personnalisée (`/letter`)** :
   - Génération en streaming basée sur les faits réels du CV et de l'offre.
   - Éditeur libre, sauvegarde, copie dans le presse-papiers, export `.txt` et export `.pdf` (`jsPDF`).
5. **Tableau de bord (`/dashboard`)** :
   - Vue synthétique du profil actif, des offres, des analyses récentes et des lettres.
6. **Limites connues (`/limitations`)** :
   - Page dédiée expliquant les limites de l'IA et les mesures de prévention.

---

## Technologies utilisées

- **Frontend :** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React
- **Intelligence artificielle :** Google Gemini API (`@ai-sdk/google`), Vercel AI SDK (`ai`), Zod
- **Backend :** Next.js Route Handlers (`app/api/*`)
- **Traitement PDF & Export :** `unpdf` (extraction serveur), `jsPDF` (export PDF de la lettre)
- **Stockage :** Persistance locale simple en JSON (`.data/store.json`, ignoré par Git), choisie pour éviter la complexité d'une base de données externe tout en permettant un vrai flux Tool Calling côté serveur.

---

## Architecture du projet

```text
app/
  page.tsx                  # Accueil
  dashboard/page.tsx        # Tableau de bord
  profile/page.tsx          # Import PDF & édition du profil CV
  offers/page.tsx           # Ajout et liste des offres d'alternance
  analysis/page.tsx         # Lancement du matching streamé + résultats
  results/page.tsx          # Historique détaillé des résultats
  letter/page.tsx           # Générateur et éditeur de lettre de motivation
  limitations/page.tsx      # Page « Limites connues »
  api/
    status/route.ts         # État de configuration Gemini (sans exposer de secret)
    cv/route.ts             # Extraction PDF + structuration Gemini + sauvegarde profil
    offer/route.ts          # CRUD offres + extraction optionnelle depuis texte brut
    matching/route.ts       # Matching streamé (Output.object + Tool Calling)
    letter/route.ts         # Génération streamée de lettre + sauvegarde
components/
  layout/                   # Navbar responsive et Footer
  profile/                  # Upload PDF et formulaire d'édition CV
  offers/                   # Formulaire d'offre et liste des offres
  matching/                 # Interface d'analyse et affichage structuré des résultats
  letter/                   # Éditeur de lettre et export PDF/TXT
  ui/                       # Bannière d'état GEMINI_API_KEY
lib/
  ai/gemini.ts              # Client Google Gemini serveur + gestion des erreurs API
  ai/tools.ts               # Outils Zod getCandidateProfile et getOfferDetails
  prompts.ts                # Centralisation obligatoire de tous les prompts Gemini
  schemas/                  # Schémas Zod réutilisables (cvSchema, offerSchema, matchingSchema)
  pdf.ts                    # Validation et extraction de texte PDF via unpdf
  storage.ts                # Lecture/écriture sécurisée dans .data/store.json
  sample-data.ts            # Exemple de CV et d'offre pour tester l'interface
  utils.ts                  # Utilitaires généraux
types/index.ts              # Types TypeScript partagés
```

---

## Installation et démarrage

### 1. Cloner le dépôt et installer les dépendances

```bash
git clone https://github.com/NIAMANE-Mustapha/Projet-AI.git
cd Projet-AI
npm install
```

### 2. Configurer les variables d'environnement

Copier le fichier d'exemple vers `.env.local` (ignoré par Git) :

```bash
cp .env.example .env.local
```

Dans `.env.local`, renseigner votre clé Google AI Studio :

```env
GEMINI_API_KEY=ta_cle_api_ici
```

Créer une clé gratuite sur Google AI Studio : <https://aistudio.google.com/apikey>

### 3. Lancer l'application

```bash
npm run dev
```

Ouvrir <http://localhost:3000>.

> **Sans clé API :** l'application démarre normalement, affiche un message explicite pour configurer `GEMINI_API_KEY`, et permet d'utiliser l'interface, les formulaires manuels, l'extraction brute de texte PDF, le stockage local et l'export PDF de lettre. Les fonctionnalités nécessitant Gemini (structuration automatique, matching IA et génération de lettre) renvoient une erreur 503 explicite tant que la clé est absente.

---

## Choix et justification du modèle Gemini

- **Modèle utilisé par défaut :** `gemini-3.8-flash` (configurable via `GEMINI_MODEL`).
- **Justification :**
  - Disponible gratuitement dans l'offre **Free Tier** de Google AI Studio (input et output gratuits dans les limites de requêtes du palier gratuit).
  - Fenêtre de contexte étendue (1M tokens), suffisante pour analyser des CV détaillés et des fiches de poste complètes.
  - Prise en charge vérifiée du **streaming**, des **sorties structurées JSON/Zod** (`Output.object`) et du **Tool Calling** combinés dans `@ai-sdk/google`.
  - Latence adaptée à une démonstration interactive en temps réel.

---

## Fonctionnement technique de l'IA

### 1. Schémas Zod utilisés (`lib/schemas/`)

- `cvSchema` (`lib/schemas/cv.ts`) : `fullName`, `email`, `phone`, `professionalProfile`, `education`, `experiences`, `technicalSkills`, `softSkills`, `languages`, `projects`, `certifications`.
- `offerSchema` (`lib/schemas/offer.ts`) : `title`, `company`, `description`, `missions`, `requiredSkills`, `preferredSkills`, `educationLevel`, `contractType`, `duration`, `location`, `workStudyRhythm`.
- `matchingSchema` (`lib/schemas/matching.ts`) :
  - `score` (`number` entre 0 et 100),
  - `strengths` (`string[]`),
  - `gaps` (`string[]`),
  - `explanation` (`string`),
  - `recommendations` (`string[]`).

### 2. Tool Calling réel (`lib/ai/tools.ts`)

Lors d'une analyse (`/api/matching`) ou d'une génération de lettre (`/api/letter`), les données complètes du candidat et de l'offre ne sont pas injectées directement dans le prompt initial :

1. Le prompt transmet uniquement les identifiants `profileId` et `offerId`.
2. Gemini appelle réellement les outils déclarés avec Zod :
   - `getCandidateProfile({ profileId })` : lit le profil validé dans `.data/store.json`.
   - `getOfferDetails({ offerId })` : lit les détails de l'offre dans `.data/store.json`.
3. L'interface affiche en direct les outils appelés pendant l'exécution.

### 3. Streaming réel (Vercel AI SDK)

- **Matching (`/api/matching`) :** utilise `streamText` avec `stopWhen: stepCountIs(5)` et `output: Output.object({ schema: matchingSchema })`, puis diffuse les événements NDJSON issus de `result.partialOutputStream` au client.
- **Lettre de motivation (`/api/letter`) :** utilise `streamText` avec `tools` et diffuse progressivement les fragments de `result.textStream` dans l'éditeur.

---

## Limites connues

Une page complète est accessible dans l'application sur `/limitations`. Elle détaille :

- Les erreurs possibles d'extraction PDF (mises en page complexes ou scans image).
- Le caractère purement indicatif du score sur 100.
- Les risques d'hallucinations, de biais et d'interprétation approximative.
- Les précautions liées aux données personnelles contenues dans un CV.
- Les garde-fous mis en place : modification manuelle avant analyse, validation Zod, transparence sur les manques et maintien de la décision humaine.
