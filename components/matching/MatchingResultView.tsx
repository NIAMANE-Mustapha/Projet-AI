"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Lightbulb,
  Scale,
  XCircle,
} from "lucide-react";
import type { MatchingResult } from "@/lib/schemas";

export interface PartialMatchingResult {
  score?: number;
  strengths?: (string | undefined)[];
  gaps?: (string | undefined)[];
  explanation?: string;
  recommendations?: (string | undefined)[];
}

export interface ToolTraceEvent {
  toolName: string;
  summary: string;
}

interface MatchingResultViewProps {
  result: PartialMatchingResult | MatchingResult;
  toolEvents: ToolTraceEvent[];
  isStreaming: boolean;
  offerId?: string;
  profileId?: string;
  offerTitle?: string;
  company?: string;
}

function getScoreBadgeStyle(score: number) {
  if (score >= 75) {
    return {
      label: "Forte adéquation indicative",
      classes: "border-emerald-300 bg-emerald-50 text-emerald-900",
      bar: "bg-emerald-600",
    };
  }
  if (score >= 50) {
    return {
      label: "Adéquation modérée indicative",
      classes: "border-amber-300 bg-amber-50 text-amber-900",
      bar: "bg-amber-500",
    };
  }
  return {
    label: "Écarts importants détectés",
    classes: "border-red-300 bg-red-50 text-red-900",
    bar: "bg-red-600",
  };
}

export function MatchingResultView({
  result,
  toolEvents,
  isStreaming,
  offerId,
  profileId,
  offerTitle,
  company,
}: MatchingResultViewProps) {
  const score =
    typeof result.score === "number"
      ? Math.max(0, Math.min(100, Math.round(result.score)))
      : null;
  const badge = score !== null ? getScoreBadgeStyle(score) : null;

  const strengths = (result.strengths ?? []).filter(
    (item): item is string => Boolean(item && item.trim()),
  );
  const gaps = (result.gaps ?? []).filter(
    (item): item is string => Boolean(item && item.trim()),
  );
  const recommendations = (result.recommendations ?? []).filter(
    (item): item is string => Boolean(item && item.trim()),
  );

  return (
    <section aria-label="Résultats de l'analyse de matching" className="space-y-6">
      {toolEvents.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
            <Cpu className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>Outils exécutés par Gemini (Tool Calling)</span>
          </div>
          <ul className="flex flex-wrap gap-2">
            {toolEvents.map((ev, index) => (
              <li
                key={`${ev.toolName}-${index}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs text-indigo-900"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-700" aria-hidden="true" />
                <code className="font-mono font-semibold">{ev.toolName}</code>
                <span className="text-indigo-700">— {ev.summary}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            {offerTitle && (
              <p className="text-sm font-medium text-indigo-700">
                {offerTitle} {company ? `· ${company}` : ""}
              </p>
            )}
            <h2 className="text-xl font-bold text-slate-950">
              Score de compatibilité indicatif
            </h2>
          </div>

          {score !== null && badge ? (
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${badge.classes}`}
              >
                {badge.label}
              </span>
              <span className="text-3xl font-bold tabular-nums text-slate-950">
                {score} / 100
              </span>
            </div>
          ) : (
            <span className="text-sm text-slate-500">
              {isStreaming ? "Calcul du score en cours..." : "En attente"}
            </span>
          )}
        </div>

        {score !== null && badge && (
          <div className="mt-4">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full transition-all duration-300 ${badge.bar}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
          <Scale className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <p>
            Ce score est une aide à la décision produite par l&apos;IA. Il reste
            indicatif, dépend de la qualité des informations saisies et ne doit jamais
            servir à sélectionner ou éliminer automatiquement un candidat.
          </p>
        </div>

        <div className="mt-5 space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Explication générale</h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {result.explanation ||
              (isStreaming
                ? "Rédaction de l'analyse en streaming..."
                : "Aucune explication disponible.")}
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-950">
              Points forts justifiés par le CV
            </h3>
          </div>
          {strengths.length > 0 ? (
            <ul className="space-y-2 text-sm text-slate-700">
              {strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              {isStreaming
                ? "Identification des compétences correspondantes..."
                : "Aucun point fort remonté."}
            </p>
          )}
        </article>

        <article className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <XCircle className="h-5 w-5 text-amber-700" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-950">
              Compétences à développer / Écarts
            </h3>
          </div>
          {gaps.length > 0 ? (
            <ul className="space-y-2 text-sm text-slate-700">
              {gaps.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">
              {isStreaming
                ? "Analyse des écarts par rapport à l'offre..."
                : "Aucun écart majeur identifié."}
            </p>
          )}
        </article>
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-950">
            Recommandations concrètes pour votre profil
          </h3>
        </div>
        {recommendations.length > 0 ? (
          <ul className="space-y-2 text-sm text-slate-700">
            {recommendations.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1 font-semibold text-indigo-700">{idx + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">
            {isStreaming
              ? "Génération des recommandations en cours..."
              : "Aucune recommandation générée."}
          </p>
        )}

        {!isStreaming && offerId && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <p className="text-xs text-slate-600">
              Vous restez libre de postuler et d&apos;adapter votre candidature.
            </p>
            <Link
              href={`/letter?offerId=${encodeURIComponent(offerId)}${
                profileId ? `&profileId=${encodeURIComponent(profileId)}` : ""
              }`}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <span>Générer la lettre de motivation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </article>
    </section>
  );
}
