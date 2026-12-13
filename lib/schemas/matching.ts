import { z } from "zod";

export const matchingSchema = z.object({
  score: z
    .number()
    .min(0)
    .max(100)
    .describe("Score indicatif de compatibilité entre 0 et 100."),
  strengths: z
    .array(z.string())
    .describe("Points forts du profil justifiés exclusivement par des éléments présents dans le CV."),
  gaps: z
    .array(z.string())
    .describe("Compétences manquantes ou écarts par rapport aux exigences de l'offre."),
  explanation: z
    .string()
    .describe("Explication claire, nuancée et pédagogique du score et des informations éventuellement insuffisantes."),
  recommendations: z
    .array(z.string())
    .describe("Actions concrètes pour améliorer le CV, préparer l'entretien ou combler les écarts."),
});

export type MatchingResult = z.infer<typeof matchingSchema>;
