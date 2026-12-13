import type { CvData, OfferData } from "@/lib/schemas";

export const SAMPLE_CV_DATA: CvData = {
  fullName: "Lina Benali",
  email: "lina.benali@exemple-univ.fr",
  phone: "06 12 34 56 78",
  professionalProfile:
    "Étudiante en Master 1 Informatique / Développement Web & Données, à la recherche d'une alternance de 12 à 24 mois à partir de septembre.",
  education: [
    {
      degree: "Master 1 MIAGE — Méthodes Informatiques Appliquées à la Gestion",
      school: "Université Paris-Saclay",
      period: "2025 - 2026",
      details: "Parcours développement web, bases de données et systèmes d'information",
    },
    {
      degree: "Licence Informatique",
      school: "Université d'Évry",
      period: "2022 - 2025",
      details: "Mention Bien",
    },
  ],
  experiences: [
    {
      title: "Stagiaire Développeuse Web Full Stack",
      company: "Atelier Numérique Local",
      period: "Avril 2025 - Juillet 2025",
      description:
        "Participation au développement d'un portail client en React, TypeScript et API REST Symfony, écriture de tests et correction de bugs.",
      skills: ["React", "TypeScript", "API REST", "Git", "SQL"],
    },
  ],
  technicalSkills: [
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "HTML / CSS",
    "Tailwind CSS",
    "SQL / PostgreSQL",
    "Git / GitHub",
  ],
  softSkills: [
    "Travail en équipe",
    "Autonomie",
    "Esprit d'analyse",
    "Communication claire",
  ],
  languages: ["Français (maternel)", "Anglais (B2)"],
  projects: [
    {
      name: "SuiviBudget Étudiant",
      description:
        "Application web de gestion de budget universitaire avec tableaux récapitulatifs et export CSV.",
      technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
    },
  ],
  certifications: ["Certification Opquast — Maîtrise de la qualité en projet Web"],
};

export const SAMPLE_OFFER_DATA: OfferData = {
  title: "Alternant(e) Développeur(se) Full Stack TypeScript / Next.js",
  company: "HexaCloud Solutions",
  description:
    "Au sein d'une équipe produit de 8 personnes, vous contribuez au développement de notre plateforme SaaS de suivi pédagogique pour les établissements d'enseignement supérieur.",
  missions: [
    "Développer de nouvelles interfaces React / Next.js accessibles et responsives",
    "Concevoir et maintenir des routes API TypeScript avec validation de données",
    "Participer aux revues de code, tests et amélioration continue sous Git",
    "Collaborer avec les designers et le chef de produit lors des sprints agiles",
  ],
  requiredSkills: [
    "TypeScript",
    "React",
    "Next.js",
    "Git",
    "API REST",
    "Bases de données SQL",
  ],
  preferredSkills: [
    "Tailwind CSS",
    "Tests automatisés (Vitest ou Playwright)",
    "Docker",
    "Notions d'accessibilité web",
  ],
  educationLevel: "Bac+4 / Bac+5 (Master ou École d'ingénieurs)",
  contractType: "Contrat d'apprentissage",
  duration: "12 à 24 mois",
  location: "Lyon ou hybride (2 jours télétravail / semaine)",
  workStudyRhythm: "3 semaines en entreprise / 1 semaine en formation",
};
