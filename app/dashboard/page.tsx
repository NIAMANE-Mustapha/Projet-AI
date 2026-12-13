"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  FileText,
  Mail,
  Sparkles,
} from "lucide-react";
import { GeminiStatusBanner } from "@/components/ui/GeminiStatusBanner";
import { formatDateFr } from "@/lib/utils";
import type {
  StoredAnalysis,
  StoredLetter,
  StoredOffer,
  StoredProfile,
} from "@/types";

export default function DashboardPage() {
  const [profile, setProfile] = useState<StoredProfile | null>(null);
  const [offers, setOffers] = useState<StoredOffer[]>([]);
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);
  const [letters, setLetters] = useState<StoredLetter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/cv").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/offer").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/matching").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/letter").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cvData, offerData, matchingData, letterData]) => {
        setProfile(cvData?.profile ?? null);
        setOffers(offerData?.offers ?? []);
        setAnalyses(matchingData?.analyses ?? []);
        setLetters(letterData?.letters ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Tableau de bord
          </h1>
          <p className="text-sm text-slate-600">
            Vue d&apos;ensemble de votre profil, de vos offres et de vos dernières
            analyses.
          </p>
        </div>

        <GeminiStatusBanner compact />
      </header>

      <GeminiStatusBanner />

      <section
        aria-label="Indicateurs de suivi"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Profil CV</span>
            <FileText className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-lg font-bold text-slate-950">
            {loading
              ? "..."
              : profile
                ? profile.data.fullName || profile.fileName
                : "Aucun CV"}
          </p>
          <Link
            href="/profile"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
          >
            <span>{profile ? "Mettre à jour" : "Importer un CV"}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Offres</span>
            <Briefcase className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-950">
            {loading ? "..." : offers.length}
          </p>
          <Link
            href="/offers"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
          >
            <span>Gérer les offres</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Analyses IA</span>
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-950">
            {loading ? "..." : analyses.length}
          </p>
          <Link
            href="/analysis"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
          >
            <span>Lancer une analyse</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Lettres</span>
            <Mail className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-950">
            {loading ? "..." : letters.length}
          </p>
          <Link
            href="/letter"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
          >
            <span>Rédiger une lettre</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="recent-analyses-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="recent-analyses-heading"
              className="flex items-center gap-2 text-base font-semibold text-slate-900"
            >
              <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>Dernières analyses de matching</span>
            </h2>
            <Link
              href="/results"
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              Tout voir
            </Link>
          </div>

          {analyses.length === 0 ? (
            <p className="text-sm text-slate-600">
              Aucune analyse effectuée pour l&apos;instant.
            </p>
          ) : (
            <ul className="space-y-3">
              {analyses.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.offerTitle}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.company} · {formatDateFr(item.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-800">
                      {item.result.score}/100
                    </span>
                    <Link
                      href={`/analysis?id=${encodeURIComponent(item.id)}`}
                      className="text-xs font-semibold text-indigo-700 hover:underline"
                    >
                      Ouvrir
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="recent-letters-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="recent-letters-heading"
              className="flex items-center gap-2 text-base font-semibold text-slate-900"
            >
              <Mail className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Lettres de motivation récentes</span>
            </h2>
            <Link
              href="/letter"
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              Ouvrir l&apos;éditeur
            </Link>
          </div>

          {letters.length === 0 ? (
            <p className="text-sm text-slate-600">
              Aucune lettre enregistrée pour l&apos;instant.
            </p>
          ) : (
            <ul className="space-y-3">
              {letters.slice(0, 5).map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.offerTitle}
                    </p>
                    <p className="text-xs text-slate-600">
                      {item.company} · {formatDateFr(item.updatedAt)}
                    </p>
                  </div>
                  <Link
                    href="/letter"
                    className="text-xs font-semibold text-indigo-700 hover:underline"
                  >
                    Modifier
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
