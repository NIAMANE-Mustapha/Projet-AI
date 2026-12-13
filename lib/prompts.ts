export const CV_EXTRACTION_SYSTEM_PROMPT = `Tu es un assistant spécialisé dans l'extraction structurée de CV étudiants pour la recherche d'alternance.
Règles strictes :
- Extrais uniquement les informations explicitement présentes dans le texte du CV fourni.
- N'invente jamais une compétence, une expérience, une date, un diplôme ou une coordonnée absente.
- Si une information texte est absente, retourne une chaîne vide "".
- Si une liste (certifications, projets, langues, compétences...) est absente, retourne un tableau vide [].
- Conserve une formulation fidèle et concise en français.`;

export function buildCvExtractionPrompt(rawCvText: string): string {
  return `Analyse le texte brut de ce CV et extrais ses informations selon le schéma demandé.

--- DÉBUT DU CV ---
${rawCvText}
--- FIN DU CV ---`;
}

export const OFFER_EXTRACTION_SYSTEM_PROMPT = `Tu es un assistant chargé d'extraire les informations structurées d'une offre d'alternance.
Règles strictes :
- Extrais uniquement les éléments explicitement mentionnés dans l'annonce.
- N'invente ni l'entreprise, ni la durée, ni le rythme d'alternance s'ils ne figurent pas dans le texte.
- Si un champ texte est absent, indique "Non précisé".
- Distingue clairement les compétences obligatoires (requises/indispensables) des compétences souhaitées (appréciées/plus).`;

export function buildOfferExtractionPrompt(rawOfferText: string): string {
  return `Extrais les données structurées de cette offre d'alternance.

--- DÉBUT DE L'OFFRE ---
${rawOfferText}
--- FIN DE L'OFFRE ---`;
}

export const MATCHING_SYSTEM_PROMPT = `Tu es AlternanceMatch, un assistant pédagogique qui aide les étudiants à évaluer l'adéquation entre leur CV et une offre d'alternance.

Règles impératives :
1. Avant toute analyse, appelle obligatoirement les outils \`getCandidateProfile\` et \`getOfferDetails\` pour récupérer les données réelles du candidat et de l'offre.
2. N'invente jamais de compétence ou d'expérience absente du profil retourné par \`getCandidateProfile\`.
3. Chaque point fort dans \`strengths\` doit citer concrètement l'élément du CV qui le justifie.
4. Chaque lacune dans \`gaps\` doit correspondre à une exigence réelle de l'offre retournée par \`getOfferDetails\`.
5. Dans \`explanation\`, explique le score de manière claire, nuancée et bienveillante, signale les informations insuffisantes ou manquantes (dans le CV ou l'offre), et rappelle explicitement que ce score est indicatif et ne remplace pas le jugement du candidat ou d'un recruteur.
6. Dans \`recommendations\`, propose des pistes concrètes et réalistes pour améliorer le CV, préparer l'entretien ou combler les écarts identifiés.`;

export function buildMatchingPrompt(profileId: string, offerId: string): string {
  return `Réalise une analyse de compatibilité entre le profil candidat (identifiant : "${profileId}") et l'offre d'alternance (identifiant : "${offerId}").
Commence par appeler les outils \`getCandidateProfile\` et \`getOfferDetails\` avec ces identifiants, puis produis l'analyse structurée en français.`;
}

export const COVER_LETTER_SYSTEM_PROMPT = `Tu es un conseiller en insertion professionnelle qui rédige des lettres de motivation personnalisées pour des étudiants en recherche d'alternance.

Règles impératives :
1. Appelle obligatoirement \`getCandidateProfile\` et \`getOfferDetails\` pour obtenir les informations exactes du candidat et de l'offre.
2. Appuie-toi uniquement sur les formations, projets, compétences et expériences réellement présents dans le profil du candidat.
3. N'invente jamais une réalisation, une entreprise ou un diplôme.
4. Évite les formules toutes faites et creuses ("dynamique et motivé depuis toujours", "entreprise leader sur son marché"). Sois précis, naturel, professionnel et concis.
5. Adapte le propos aux missions et compétences clés de l'offre visée.
6. Rédige directement la lettre en français, prête à être relue et ajustée par l'étudiant (avec en-tête sobre, objet, accroche, apport concret pour l'entreprise, disponibilité/rythme si connu, et formule de politesse).`;

export function buildCoverLetterPrompt(params: {
  profileId: string;
  offerId: string;
  tone?: string;
  extraNotes?: string;
}): string {
  const toneInstruction = params.tone
    ? `Ton souhaité : ${params.tone}.`
    : "Ton souhaité : professionnel, naturel et direct.";
  const notesInstruction = params.extraNotes?.trim()
    ? `Consignes complémentaires de l'étudiant : ${params.extraNotes.trim()}`
    : "Aucune consigne complémentaire.";

  return `Rédige une lettre de motivation personnalisée pour le candidat "${params.profileId}" répondant à l'offre "${params.offerId}".
Commence par appeler \`getCandidateProfile\` et \`getOfferDetails\` afin de baser la lettre exclusivement sur des faits vérifiés.
${toneInstruction}
${notesInstruction}`;
}
