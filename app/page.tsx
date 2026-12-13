import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileText,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { GeminiStatusBanner } from "@/components/ui/GeminiStatusBanner";

const WORKFLOW_STEPS = [
  {
    step: "1",
    title: "Importer votre CV PDF",
    description:
      "Déposez votre CV au format PDF. Le texte est extrait côté serveur, structuré par Gemini avec Zod, puis reste entièrement modifiable.",
    href: "/profile",
    cta: "Gérer mon profil",
    icon: FileText,
  },
  {
    step: "2",
    title: "Ajouter une offre d'alternance",
    description:
      "Saisissez une annonce manuellement ou utilisez l'extraction assistée à partir d'un texte d'offre copié-collé.",
    href: "/offers",
    cta: "Ajouter une offre",
    icon: Briefcase,
  },
  {
    step: "3",
    title: "Analyser la compatibilité",
    description:
      "Le modèle appelle des outils serveur pour lire votre CV et l'offre, puis streame en direct un score expliqué, vos points forts et les écarts.",
    href: "/analysis",
    cta: "Lancer une analyse",
    icon: Sparkles,
  },
  {
    step: "4",
    title: "Rédiger votre lettre",
    description:
      "Générez une lettre de motivation personnalisée en streaming à partir de vos expériences réelles, modifiez-la puis exportez-la en PDF.",
    href: "/letter",
    cta: "Créer une lettre",
    icon: CheckCircle2,
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <GeminiStatusBanner />

      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Projet universitaire — IA intégrée à une application web</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Ciblez les offres d&apos;alternance qui correspondent vraiment à votre profil
          </h1>

          <p className="max-w-[65ch] text-base leading-relaxed text-slate-600 sm:text-lg">
            AlternanceMatch aide les étudiants à analyser objectivement leur CV face aux
            exigences d&apos;une offre d&apos;alternance, à repérer les compétences à
            renforcer et à préparer des candidatures personnalisées sans perdre de temps.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/profile"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <span>Importer mon CV</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>Ouvrir le tableau de bord</span>
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="workflow-heading" className="space-y-6">
        <div className="space-y-1">
          <h2
            id="workflow-heading"
            className="text-xl font-bold tracking-tight text-slate-950"
          >
            Parcours en 4 étapes
          </h2>
          <p className="text-sm text-slate-600">
            Une démarche progressive où vous gardez le contrôle à chaque validation.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.step}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700">
                      {item.step}
                    </span>
                    <Icon className="h-5 w-5 text-slate-400" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>

                <div className="pt-5">
                  <Link
                    href={item.href}
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-800 hover:underline"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="principles-heading"
        className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:grid-cols-2 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <Scale className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
          <div className="space-y-1">
            <h2
              id="principles-heading"
              className="text-base font-semibold text-slate-900"
            >
              Aide à la décision, jamais sélection automatique
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Le score de compatibilité est uniquement indicatif pour orienter
              l&apos;étudiant. Il ne doit jamais servir à filtrer ou éliminer un candidat.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900">
              Transparence et validation humaine
            </h3>
            <p className="text-sm leading-relaxed text-slate-600">
              Toutes les données extraites du CV sont modifiables avant analyse. Consultez
              la page{" "}
              <Link
                href="/limitations"
                className="font-semibold text-indigo-700 underline underline-offset-2"
              >
                Limites connues
              </Link>{" "}
              pour comprendre les risques et garanties du système.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
