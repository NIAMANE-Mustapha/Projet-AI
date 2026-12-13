import { z } from "zod";

export const educationItemSchema = z.object({
  degree: z
    .string()
    .describe("Intitulé du diplôme ou de la formation (ex. Master MIAGE)."),
  school: z
    .string()
    .describe("Nom de l'établissement ou de l'université."),
  period: z
    .string()
    .describe("Période ou année (ex. 2024 - 2026). Vide si non précisé."),
  details: z
    .string()
    .describe("Précisions présentes dans le CV (spécialité, mention). Vide si absent."),
});

export const experienceItemSchema = z.object({
  title: z
    .string()
    .describe("Intitulé du poste ou du stage."),
  company: z
    .string()
    .describe("Nom de l'entreprise ou de l'organisation."),
  period: z
    .string()
    .describe("Période ou durée (ex. Avril 2025 - Juillet 2025). Vide si non précisé."),
  description: z
    .string()
    .describe("Résumé factuel des missions réalisées selon le CV."),
  skills: z
    .array(z.string())
    .describe("Compétences ou technologies mentionnées pour cette expérience."),
});

export const projectItemSchema = z.object({
  name: z.string().describe("Nom du projet académique ou personnel."),
  description: z
    .string()
    .describe("Description fidèle au CV."),
  technologies: z
    .array(z.string())
    .describe("Technologies ou outils cités pour ce projet."),
});

export const cvSchema = z.object({
  fullName: z
    .string()
    .describe("Nom et prénom du candidat. Chaîne vide si absent."),
  email: z
    .string()
    .describe("Adresse email du candidat. Chaîne vide si absente."),
  phone: z
    .string()
    .describe("Numéro de téléphone. Chaîne vide si absent."),
  professionalProfile: z
    .string()
    .describe("Titre ou résumé du profil professionnel tel qu'indiqué dans le CV."),
  education: z
    .array(educationItemSchema)
    .describe("Liste des formations et diplômes figurant dans le CV."),
  experiences: z
    .array(experienceItemSchema)
    .describe("Liste des expériences professionnelles (stages, alternances, emplois)."),
  technicalSkills: z
    .array(z.string())
    .describe("Compétences techniques (langages, frameworks, outils, méthodes)."),
  softSkills: z
    .array(z.string())
    .describe("Compétences personnelles et transversales explicitement mentionnées."),
  languages: z
    .array(z.string())
    .describe("Langues parlées et niveaux éventuels (ex. Anglais B2)."),
  projects: z
    .array(projectItemSchema)
    .describe("Projets universitaires ou personnels présents dans le CV."),
  certifications: z
    .array(z.string())
    .describe("Certifications ou habilitations mentionnées dans le CV."),
});

export type CvData = z.infer<typeof cvSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type ProjectItem = z.infer<typeof projectItemSchema>;
