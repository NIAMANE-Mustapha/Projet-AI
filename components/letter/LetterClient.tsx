"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  FileDown,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";
import { GeminiStatusBanner } from "@/components/ui/GeminiStatusBanner";
import type { StoredLetter, StoredOffer, StoredProfile } from "@/types";

export function LetterClient() {
  const searchParams = useSearchParams();
  const initialOfferId = searchParams.get("offerId") || "";
  const initialProfileId = searchParams.get("profileId") || "";

  const [profiles, setProfiles] = useState<StoredProfile[]>([]);
  const [offers, setOffers] = useState<StoredOffer[]>([]);
  const [letters, setLetters] = useState<StoredLetter[]>([]);

  const [selectedProfileId, setSelectedProfileId] = useState(initialProfileId);
  const [selectedOfferId, setSelectedOfferId] = useState(initialOfferId);
  const [tone, setTone] = useState("Professionnel, naturel et concret");
  const [extraNotes, setExtraNotes] = useState("");

  const [activeLetterId, setActiveLetterId] = useState<string | undefined>();
  const [content, setContent] = useState("");
  const [toolEvents, setToolEvents] = useState<
    Array<{ toolName: string; summary: string }>
  >([]);

  const [loading, setLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/cv").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/offer").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/letter").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cvData, offerData, letterData]) => {
        const loadedProfiles: StoredProfile[] = cvData?.profiles ?? [];
        const loadedOffers: StoredOffer[] = offerData?.offers ?? [];
        const loadedLetters: StoredLetter[] = letterData?.letters ?? [];

        setProfiles(loadedProfiles);
        setOffers(loadedOffers);
        setLetters(loadedLetters);

        if (!initialProfileId && loadedProfiles[0]) {
          setSelectedProfileId(loadedProfiles[0].id);
        }
        if (!initialOfferId && loadedOffers[0]) {
          setSelectedOfferId(loadedOffers[0].id);
        }
        if (!initialOfferId && loadedLetters[0]) {
          setActiveLetterId(loadedLetters[0].id);
          setContent(loadedLetters[0].content);
        }
      })
      .finally(() => setLoading(false));
  }, [initialOfferId, initialProfileId]);

  async function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    if (!selectedProfileId || !selectedOfferId) {
      setErrorMessage(
        "Sélectionnez un profil candidat et une offre avant de générer la lettre.",
      );
      return;
    }

    setContent("");
    setToolEvents([]);
    setActiveLetterId(undefined);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileId: selectedProfileId,
          offerId: selectedOfferId,
          tone,
          extraNotes,
        }),
      });

      if (!response.ok || !response.body) {
        const errPayload = await response.json().catch(() => null);
        setErrorMessage(
          errPayload?.message || "Impossible de générer la lettre de motivation.",
        );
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

          const evt = JSON.parse(trimmed) as {
            type: string;
            toolName?: string;
            summary?: string;
            text?: string;
            letterId?: string;
            content?: string;
            message?: string;
          };

          if (evt.type === "tool" && evt.toolName) {
            setToolEvents((prev) => [
              ...prev,
              {
                toolName: evt.toolName!,
                summary: evt.summary ?? "Données vérifiées",
              },
            ]);
          } else if (evt.type === "delta" && evt.text) {
            setContent((prev) => prev + evt.text);
          } else if (evt.type === "complete") {
            if (evt.letterId) setActiveLetterId(evt.letterId);
            if (evt.content) setContent(evt.content);
            setStatusMessage(
              "Lettre générée. Relisez-la et ajustez-la avant de l'exporter.",
            );
            fetch("/api/letter")
              .then((r) => (r.ok ? r.json() : null))
              .then((d) => {
                if (Array.isArray(d?.letters)) setLetters(d.letters);
              });
          } else if (evt.type === "error") {
            setErrorMessage(
              evt.message || "Une erreur est survenue pendant la génération.",
            );
          }
        }
      }
    } catch {
      setErrorMessage("Erreur réseau pendant la génération de la lettre.");
    } finally {
      setIsStreaming(false);
    }
  }

  async function handleSaveEdits() {
    setErrorMessage(null);
    setStatusMessage(null);
    setIsSaving(true);

    const chosenOffer = offers.find((o) => o.id === selectedOfferId);
    try {
      const response = await fetch("/api/letter", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: activeLetterId,
          profileId: selectedProfileId,
          offerId: selectedOfferId,
          offerTitle: chosenOffer?.data.title || "Candidature alternance",
          company: chosenOffer?.data.company || "Entreprise",
          content,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setErrorMessage(
          payload.message || "Impossible d'enregistrer vos modifications.",
        );
        return;
      }

      setActiveLetterId(payload.letter.id);
      setStatusMessage("Modifications enregistrées.");
      setLetters((prev) => [
        payload.letter,
        ...prev.filter((l) => l.id !== payload.letter.id),
      ]);
    } catch {
      setErrorMessage("Erreur réseau lors de l'enregistrement.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCopy() {
    if (!content.trim()) return;
    try {
      await navigator.clipboard.writeText(content);
      setStatusMessage("Lettre copiée dans le presse-papiers.");
    } catch {
      setErrorMessage(
        "Impossible d'accéder au presse-papiers. Sélectionnez le texte manuellement.",
      );
    }
  }

  function handleExportPdf() {
    if (!content.trim()) return;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    const marginLeft = 20;
    const maxLineWidth = 170;
    const lines = doc.splitTextToSize(content, maxLineWidth) as string[];
    let cursorY = 22;

    for (const line of lines) {
      if (cursorY > 275) {
        doc.addPage();
        cursorY = 22;
      }
      doc.text(line, marginLeft, cursorY);
      cursorY += 6;
    }

    const chosenOffer = offers.find((o) => o.id === selectedOfferId);
    const safeCompany = (chosenOffer?.data.company || "candidature")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    doc.save(`lettre-motivation-${safeCompany}.pdf`);
    setStatusMessage("Export PDF téléchargé.");
  }

  function handleExportTxt() {
    if (!content.trim()) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lettre-de-motivation.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Lettre de motivation personnalisée
        </h1>
        <p className="text-sm text-slate-600">
          Générez un brouillon en streaming à partir de vos expériences réelles, puis
          modifiez, copiez ou exportez en PDF.
        </p>
      </header>

      <GeminiStatusBanner />

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleGenerate}
          aria-labelledby="letter-form-heading"
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1"
        >
          <h2 id="letter-form-heading" className="text-base font-semibold text-slate-900">
            Paramètres de génération
          </h2>

          {loading ? (
            <p className="text-sm text-slate-600">Chargement...</p>
          ) : (
            <>
              <div>
                <label
                  htmlFor="letter-profile"
                  className="mb-1 block text-sm font-medium text-slate-800"
                >
                  Profil candidat
                </label>
                <select
                  id="letter-profile"
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {profiles.length === 0 ? (
                    <option value="">Aucun profil enregistré</option>
                  ) : (
                    profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.data.fullName || p.fileName}
                      </option>
                    ))
                  )}
                </select>
                {profiles.length === 0 && (
                  <p className="mt-1 text-xs text-slate-600">
                    <Link href="/profile" className="font-semibold text-indigo-700 underline">
                      Créer votre profil
                    </Link>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="letter-offer"
                  className="mb-1 block text-sm font-medium text-slate-800"
                >
                  Offre visée
                </label>
                <select
                  id="letter-offer"
                  value={selectedOfferId}
                  onChange={(e) => setSelectedOfferId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
                  <p className="mt-1 text-xs text-slate-600">
                    <Link href="/offers" className="font-semibold text-indigo-700 underline">
                      Ajouter une offre
                    </Link>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="letter-tone"
                  className="mb-1 block text-sm font-medium text-slate-800"
                >
                  Ton de la lettre
                </label>
                <select
                  id="letter-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Professionnel, naturel et concret">
                    Professionnel, naturel et concret
                  </option>
                  <option value="Enthousiaste et orienté projets">
                    Enthousiaste et orienté projets
                  </option>
                  <option value="Sobre et structuré">Sobre et structuré</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="letter-notes"
                  className="mb-1 block text-sm font-medium text-slate-800"
                >
                  Précisions à mettre en avant (optionnel)
                </label>
                <textarea
                  id="letter-notes"
                  rows={3}
                  value={extraNotes}
                  onChange={(e) => setExtraNotes(e.target.value)}
                  placeholder="Ex. Disponible dès septembre, rythme 3 semaines / 1 semaine..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={isStreaming}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {isStreaming ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Rédaction en streaming...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Générer la lettre avec Gemini</span>
                  </>
                )}
              </button>
            </>
          )}

          {letters.length > 0 && (
            <div className="border-t border-slate-200 pt-4">
              <p className="mb-2 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                Lettres enregistrées ({letters.length})
              </p>
              <ul className="space-y-1.5">
                {letters.slice(0, 5).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLetterId(item.id);
                        setContent(item.content);
                        setStatusMessage(`Lettre « ${item.offerTitle} » chargée.`);
                      }}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left text-xs hover:bg-slate-50"
                    >
                      <span className="block font-semibold text-slate-900">
                        {item.offerTitle}
                      </span>
                      <span className="text-slate-500">{item.company}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>

        <section
          aria-labelledby="letter-editor-heading"
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <h2 id="letter-editor-heading" className="text-lg font-semibold text-slate-900">
              Éditeur et export
            </h2>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSaveEdits}
                disabled={isSaving || isStreaming || content.trim().length < 20}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Enregistrer</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!content.trim()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copier</span>
              </button>

              <button
                type="button"
                onClick={handleExportTxt}
                disabled={!content.trim()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export TXT</span>
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                disabled={!content.trim()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Exporter en PDF</span>
              </button>
            </div>
          </div>

          {toolEvents.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-2.5 text-xs text-indigo-900">
              <Cpu className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              <span className="font-semibold">Outils appelés :</span>
              {toolEvents.map((ev, idx) => (
                <code
                  key={`${ev.toolName}-${idx}`}
                  className="rounded bg-white px-2 py-0.5 font-mono text-indigo-800"
                >
                  {ev.toolName}
                </code>
              ))}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="letter-content-textarea"
              className="mb-1.5 block text-sm font-medium text-slate-800"
            >
              Contenu de la lettre (modifiable librement)
            </label>
            <textarea
              id="letter-content-textarea"
              rows={18}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Générez une lettre avec Gemini ou rédigez directement votre texte ici pour l'enregistrer et l'exporter en PDF."
              className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-900"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
