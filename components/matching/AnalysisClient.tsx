"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, Loader2, Play, Sparkles } from "lucide-react";
import {
  MatchingResultView,
  type PartialMatchingResult,
  type ToolTraceEvent,
} from "@/components/matching/MatchingResultView";
import { GeminiStatusBanner } from "@/components/ui/GeminiStatusBanner";
import type { StoredOffer, StoredProfile } from "@/types";

export function AnalysisClient() {
  const searchParams = useSearchParams();
  const initialOfferId = searchParams.get("offerId") || "";
  const initialAnalysisId = searchParams.get("id") || "";

  const [profiles, setProfiles] = useState<StoredProfile[]>([]);
  const [offers, setOffers] = useState<StoredOffer[]>([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [selectedOfferId, setSelectedOfferId] = useState(initialOfferId);
  const [loadingData, setLoadingData] = useState(true);

  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toolEvents, setToolEvents] = useState<ToolTraceEvent[]>([]);
  const [partialResult, setPartialResult] =
    useState<PartialMatchingResult | null>(null);
  const [activeMeta, setActiveMeta] = useState<{
    offerTitle?: string;
    company?: string;
    offerId?: string;
    profileId?: string;
  }>({});

  useEffect(() => {
    Promise.all([
      fetch("/api/cv").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/offer").then((r) => (r.ok ? r.json() : null)),
      initialAnalysisId
        ? fetch(`/api/matching?id=${encodeURIComponent(initialAnalysisId)}`).then(
            (r) => (r.ok ? r.json() : null),
          )
        : Promise.resolve(null),
    ])
      .then(([cvData, offerData, analysisData]) => {
        const loadedProfiles: StoredProfile[] = cvData?.profiles ?? [];
        const loadedOffers: StoredOffer[] = offerData?.offers ?? [];
        setProfiles(loadedProfiles);
        setOffers(loadedOffers);

        if (loadedProfiles[0] && !selectedProfileId) {
          setSelectedProfileId(loadedProfiles[0].id);
        }
        if (!initialOfferId && loadedOffers[0]) {
          setSelectedOfferId(loadedOffers[0].id);
        }

        if (analysisData?.analysis) {
          const saved = analysisData.analysis;
          setSelectedProfileId(saved.profileId);
          setSelectedOfferId(saved.offerId);
          setPartialResult(saved.result);
          setToolEvents(
            (saved.toolsCalled ?? []).map((name: string) => ({
              toolName: name,
              summary: "Exécuté lors de l'analyse enregistrée",
            })),
          );
          setActiveMeta({
            offerTitle: saved.offerTitle,
            company: saved.company,
            offerId: saved.offerId,
            profileId: saved.profileId,
          });
        }
      })
      .finally(() => setLoadingData(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAnalysisId, initialOfferId]);

  async function handleRunMatching(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!selectedProfileId || !selectedOfferId) {
      setErrorMessage(
        "Sélectionnez un profil candidat et une offre d'alternance pour lancer l'analyse.",
      );
      return;
    }

    const chosenOffer = offers.find((o) => o.id === selectedOfferId);
    setActiveMeta({
      offerTitle: chosenOffer?.data.title,
      company: chosenOffer?.data.company,
      offerId: selectedOfferId,
      profileId: selectedProfileId,
    });
    setPartialResult({});
    setToolEvents([]);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/matching", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: selectedProfileId,
          offerId: selectedOfferId,
        }),
      });

      if (!response.ok || !response.body) {
        const errPayload = await response.json().catch(() => null);
        setErrorMessage(
          errPayload?.message ||
            "Impossible de démarrer l'analyse de matching.",
        );
        setPartialResult(null);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          const eventObj = JSON.parse(trimmed) as {
            type: string;
            toolName?: string;
            summary?: string;
            data?: PartialMatchingResult;
            message?: string;
          };

          if (eventObj.type === "tool" && eventObj.toolName) {
            setToolEvents((prev) => [
              ...prev,
              {
                toolName: eventObj.toolName!,
                summary: eventObj.summary ?? "Données chargées",
              },
            ]);
          } else if (eventObj.type === "partial" && eventObj.data) {
            setPartialResult(eventObj.data);
          } else if (eventObj.type === "complete" && eventObj.data) {
            setPartialResult(eventObj.data);
          } else if (eventObj.type === "error") {
            setErrorMessage(
              eventObj.message || "Erreur pendant la génération streamée.",
            );
          }
        }
      }
    } catch {
      setErrorMessage(
        "Erreur de connexion pendant le streaming de l'analyse.",
      );
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Analyse de compatibilité IA
          </h1>
          <p className="text-sm text-slate-600">
            Comparez votre CV à une offre d&apos;alternance via Gemini (streaming +
            tool calling + sortie structurée Zod).
          </p>
        </div>

        <Link
          href="/results"
          className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Historique des résultats
        </Link>
      </header>

      <GeminiStatusBanner />

      <form
        onSubmit={handleRunMatching}
        aria-labelledby="matching-config-heading"
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2 id="matching-config-heading" className="text-lg font-semibold text-slate-900">
            Sélectionner le profil et l&apos;offre à comparer
          </h2>
        </div>

        {loadingData ? (
          <p className="text-sm text-slate-600">Chargement des profils et des offres...</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="matching-profile-select"
                className="mb-1 block text-sm font-medium text-slate-800"
              >
                Profil candidat (CV)
              </label>
              <select
                id="matching-profile-select"
                value={selectedProfileId}
                onChange={(e) => setSelectedProfileId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {profiles.length === 0 ? (
                  <option value="">Aucun profil enregistré</option>
                ) : (
                  profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.data.fullName || p.fileName} ({p.data.technicalSkills.length}{" "}
                      compétences)
                    </option>
                  ))
                )}
              </select>
              {profiles.length === 0 && (
                <p className="mt-1.5 text-xs text-slate-600">
                  <Link href="/profile" className="font-semibold text-indigo-700 underline">
                    Importer ou créer un profil d&apos;abord
                  </Link>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="matching-offer-select"
                className="mb-1 block text-sm font-medium text-slate-800"
              >
                Offre d&apos;alternance
              </label>
              <select
                id="matching-offer-select"
                value={selectedOfferId}
                onChange={(e) => setSelectedOfferId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {offers.length === 0 ? (
                  <option value="">Aucune offre enregistrée</option>
                ) : (
                  offers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.data.title} — {o.data.company}
                    </option>
                  ))
                )}
              </select>
              {offers.length === 0 && (
                <p className="mt-1.5 text-xs text-slate-600">
                  <Link href="/offers" className="font-semibold text-indigo-700 underline">
                    Ajouter une offre d&apos;abord
                  </Link>
                </p>
              )}
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-300 bg-red-50 p-3.5 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isStreaming || loadingData}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isStreaming ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Analyse streamée en cours...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Lancer l&apos;analyse IA</span>
            </>
          )}
        </button>
      </form>

      {partialResult && (
        <MatchingResultView
          result={partialResult}
          toolEvents={toolEvents}
          isStreaming={isStreaming}
          offerId={activeMeta.offerId}
          profileId={activeMeta.profileId}
          offerTitle={activeMeta.offerTitle}
          company={activeMeta.company}
        />
      )}
    </div>
  );
}
