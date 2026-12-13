import { z } from "zod";

export const offerSchema = z.object({
  title: z
    .string()
    .min(2, "L'intitulé du poste est obligatoire.")
    .describe("Intitulé du poste d'alternance."),
  company: z
    .string()
    .min(1, "Le nom de l'entreprise est obligatoire.")
    .describe("Nom de l'entreprise qui recrute."),
  description: z
    .string()
    .min(10, "La description du poste est trop courte.")
    .describe("Présentation générale du poste et du contexte."),
  missions: z
    .array(z.string())
    .describe("Missions principales confiées à l'alternant."),
  requiredSkills: z
    .array(z.string())
    .describe("Compétences obligatoires demandées pour le poste."),
  preferredSkills: z
    .array(z.string())
    .describe("Compétences souhaitées ou appréciées en plus."),
  educationLevel: z
    .string()
    .describe("Niveau d'études attendu (ex. Bac+4 / Bac+5, Master, Licence Pro)."),
  contractType: z
    .string()
    .describe("Type de contrat (Apprentissage, Professionnalisation ou Alternance)."),
  duration: z
    .string()
    .describe("Durée du contrat (ex. 12 mois, 24 mois)."),
  location: z
    .string()
    .describe("Ville, département ou mode de travail (présentiel / hybride)."),
  workStudyRhythm: z
    .string()
    .describe("Rythme d'alternance si disponible (ex. 3 semaines entreprise / 1 semaine école)."),
});

export type OfferData = z.infer<typeof offerSchema>;
