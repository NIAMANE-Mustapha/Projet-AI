"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BarChart3, Clock } from "lucide-react";
import { MatchingResultView } from "@/components/matching/MatchingResultView";
import { formatDateFr } from "@/lib/utils";
import type { StoredAnalysis } from "@/types";

export default function ResultsPage() {
  const [analyses, setAnalyses] = useState<StoredAnalysis[]>([]);
  const [selected, setSelected] = useState<StoredAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/matching")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list: StoredAnalysis[] = data?.analyses ?? [];
        setAnalyses(list);
        if (list[0]) {
          setSelected(list[0]);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Résultats des analyses
          </h1>
          <p className="text-sm text-slate-600">
            Consultez vos analyses enregistrées, les scores indicatifs et les
            recommandations associées.
          </p>
        </div>

        <Link
          href="/analysis"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <span>Nouvelle analyse</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      {loading ? (
        <p className="text-sm text-slate-600">Chargement des résultats...</p>
      ) : analyses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          Aucune analyse enregistrée pour le moment.{" "}
          <Link href="/analysis" className="font-semibold text-indigo-700 underline">
            Lancer votre première analyse
          </Link>
          .
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <aside aria-label="Liste des analyses" className="space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <BarChart3 className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>Analyses récentes ({analyses.length})</span>
            </h2>
            <ul className="space-y-2">
              {analyses.map((item) => {
                const isActive = selected?.id === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className={`w-full rounded-xl border p-4 text-left transition-colors ${
                        isActive
                          ? "border-indigo-300 bg-indigo-50"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">
                          {item.offerTitle}
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-indigo-800 ring-1 ring-indigo-200">
                          {item.result.score}/100
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{item.company}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatDateFr(item.createdAt)}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="lg:col-span-2">
            {selected && (
              <MatchingResultView
                result={selected.result}
                toolEvents={selected.toolsCalled.map((name) => ({
                  toolName: name,
                  summary: "Exécuté côté serveur",
                }))}
                isStreaming={false}
                offerId={selected.offerId}
                profileId={selected.profileId}
                offerTitle={selected.offerTitle}
                company={selected.company}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
