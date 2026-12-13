import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Limites connues",
  description:
    "Présentation transparente des limites de l'intelligence artificielle dans AlternanceMatch et des mesures de prévention mises en place.",
};

const KNOWN_LIMITS = [
  {
    title: "Erreurs d'extraction des CV au format PDF",
    detail:
      "Les CV contenant plusieurs colonnes, des graphiques, des icônes ou générés sous forme d'image scannée peuvent perdre leur ordre de lecture lors de l'extraction de texte.",
  },
  {
    title: "Informations mal interprétées",
    detail:
      "Un sigle ambigu, un niveau de langue implicite ou une expérience associative courte peuvent être mal catégorisés par le modèle lors de la structuration JSON.",
  },
  {
    title: "Limites de compréhension des offres",
    detail:
      "Les annonces d'alternance mêlent souvent des compétences indispensables et des souhaits secondaires. Une formulation vague peut fausser la distinction entre prérequis et bonus.",
  },
  {
    title: "Caractère strictement indicatif du score",
    detail:
      "Le score sur 100 est une estimation qualitative produite par un modèle de langage, et non une mesure mathématique exacte. Deux exécutions peuvent varier de quelques points.",
  },
  {
    title: "Hallucinations possibles",
    detail:
      "Malgré des consignes strictes dans les prompts, un modèle génératif peut parfois extrapoler un lien entre deux compétences ou supposer une maîtrise non démontrée.",
  },
  {
    title: "Biais potentiels",
    detail:
      "Les LLM reproduisent certains biais présents dans leurs données d'entraînement (formulations attendues, intitulés de postes standardisés ou survalorisation de certains mots-clés).",
  },
  {
    title: "Limites des lettres de motivation générées",
    detail:
      "Une lettre générée par IA peut manquer de singularité ou adopter un ton trop formel si l'étudiant ne relit pas le texte pour y ajouter ses motivations personnelles.",
  },
  {
    title: "Risques liés aux données personnelles",
    detail:
      "Un CV contient des données personnelles (nom, email, téléphone, parcours). Lors d'une analyse, ces éléments sont envoyés à l'API Google Gemini pour traitement et stockés localement sur le poste.",
  },
];

const SAFEGUARDS = [
  {
    title: "Validation et correction humaine systématique",
    detail:
      "Après l'extraction PDF, l'étudiant visualise l'ensemble des champs extraits et peut les corriger ou les compléter avant toute analyse.",
  },
  {
    title: "Traçabilité par Tool Calling et schémas Zod",
    detail:
      "Les sorties de Gemini sont validées côté serveur par des schémas Zod stricts et s'appuient sur les outils `getCandidateProfile` et `getOfferDetails` qui lisent les données validées.",
  },
  {
    title: "Transparence sur le score et les manques",
    detail:
      "Le score est toujours accompagné d'une explication, de points forts justifiés par le CV, de lacunes explicites et d'un rappel des informations insuffisantes.",
  },
  {
    title: "Aucune décision automatisée de recrutement",
    detail:
      "AlternanceMatch est conçu exclusivement comme un outil d'aide à la préparation pour l'étudiant, jamais comme un filtre de tri automatique de candidats.",
  },
  {
    title: "Protection des secrets et données locales",
    detail:
      "La clé `GEMINI_API_KEY` reste strictement côté serveur (`.env.local`, ignoré par Git), et aucune donnée réelle de CV n'est versionnée dans le dépôt.",
  },
];

export default function LimitationsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <header className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Transparence &amp; Usage responsable de l&apos;IA</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Limites connues du système
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
          Conformément aux bonnes pratiques d&apos;ingénierie IA, cette page documente
          ce que l&apos;application sait faire, ses fragilités connues et les garde-fous
          mis en place pour protéger l&apos;utilisateur.
        </p>
      </header>

      <section
        aria-label="Avertissement principal"
        className="rounded-xl border border-indigo-200 bg-indigo-50 p-5 text-indigo-950"
      >
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-700" aria-hidden="true" />
          <p className="text-sm leading-relaxed">
            <strong>Principe fondamental :</strong> l&apos;application ne doit jamais
            prendre une décision de recrutement à la place d&apos;un humain. Le score
            proposé sert uniquement à vous aider à relire votre CV et à préparer vos
            candidatures.
          </p>
        </div>
      </section>

      <section aria-labelledby="limits-list-heading" className="space-y-4">
        <h2
          id="limits-list-heading"
          className="text-xl font-bold tracking-tight text-slate-950"
        >
          Limites techniques et méthodologiques
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {KNOWN_LIMITS.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="safeguards-heading" className="space-y-4">
        <h2
          id="safeguards-heading"
          className="text-xl font-bold tracking-tight text-slate-950"
        >
          Mesures de prévention intégrées
        </h2>
        <ul className="space-y-3">
          {SAFEGUARDS.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-sm text-slate-700">
          Prêt à tester l&apos;outil en gardant la main sur vos données ?
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/profile"
            className="inline-flex min-h-10 items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Importer mon CV
          </Link>
          <Link
            href="/analysis"
            className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Aller à l&apos;analyse
          </Link>
        </div>
      </div>
    </div>
  );
}
