"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Plus, Sparkles } from "lucide-react";
import { SAMPLE_OFFER_DATA } from "@/lib/sample-data";
import type { OfferData } from "@/lib/schemas";
import { parseLines, parseLinesOrCommas } from "@/lib/utils";
import type { StoredOffer } from "@/types";

interface OfferFormProps {
  onOfferCreated: (offer: StoredOffer) => void;
}

const EMPTY_OFFER: OfferData = {
  title: "",
  company: "",
  description: "",
  missions: [],
  requiredSkills: [],
  preferredSkills: [],
  educationLevel: "",
  contractType: "Contrat d'apprentissage",
  duration: "",
  location: "",
  workStudyRhythm: "",
};

export function OfferForm({ onOfferCreated }: OfferFormProps) {
  const [rawText, setRawText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  const [form, setForm] = useState<OfferData>(EMPTY_OFFER);
  const [missionsText, setMissionsText] = useState("");
  const [requiredText, setRequiredText] = useState("");
  const [preferredText, setPreferredText] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  function applyOfferToForm(offer: OfferData) {
    setForm(offer);
    setMissionsText(offer.missions.join("\n"));
    setRequiredText(offer.requiredSkills.join(", "));
    setPreferredText(offer.preferredSkills.join(", "));
  }

  async function handleExtractOffer() {
    setExtractError(null);
    if (rawText.trim().length < 40) {
      setExtractError(
        "Collez un texte d'annonce plus complet (au moins 40 caractères).",
      );
      return;
    }

    setIsExtracting(true);
    try {
      const response = await fetch("/api/offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "extract", rawText }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setExtractError(
          payload.message || "Erreur lors de l'extraction de l'annonce.",
        );
        return;
      }

      if (payload.extracted) {
        applyOfferToForm(payload.extracted);
        setSaveSuccess(
          "Annonce préremplie par Gemini. Vérifiez les champs puis enregistrez l'offre.",
        );
      }
    } catch {
      setExtractError("Erreur réseau lors de l'extraction de l'annonce.");
    } finally {
      setIsExtracting(false);
    }
  }

  async function handleSaveOffer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);
    setSaveSuccess(null);
    setIsSaving(true);

    const payloadData: OfferData = {
      ...form,
      missions: parseLines(missionsText),
      requiredSkills: parseLinesOrCommas(requiredText),
      preferredSkills: parseLinesOrCommas(preferredText),
    };

    try {
      const response = await fetch("/api/offer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "manual", data: payloadData }),
      });

      const result = await response.json();
      if (!response.ok) {
        setSaveError(
          result.message || "Vérifiez les champs obligatoires de l'offre.",
        );
        return;
      }

      onOfferCreated(result.offer);
      setSaveSuccess(`Offre « ${result.offer.data.title} » enregistrée.`);
      applyOfferToForm(EMPTY_OFFER);
      setRawText("");
    } catch {
      setSaveError("Erreur réseau lors de l'enregistrement de l'offre.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="offer-extract-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 id="offer-extract-heading" className="text-base font-semibold text-slate-900">
              Optionnel : préremplir depuis le texte d&apos;une annonce (IA)
            </h2>
            <p className="text-sm text-slate-600">
              Collez une offre d&apos;alternance pour extraire les champs selon{" "}
              <code className="font-mono text-xs text-indigo-700">offerSchema</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              applyOfferToForm(SAMPLE_OFFER_DATA);
              setSaveError(null);
              setSaveSuccess(
                "Offre d'exemple chargée dans le formulaire. Cliquez sur « Enregistrer l'offre » pour l'ajouter.",
              );
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>Charger une offre d&apos;exemple</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label htmlFor="raw-offer-text" className="block text-sm font-medium text-slate-800">
            Texte brut de l&apos;annonce
          </label>
          <textarea
            id="raw-offer-text"
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Collez ici l'intitulé, les missions, les compétences demandées, la durée, le rythme..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900"
          />

          {extractError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{extractError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleExtractOffer}
            disabled={isExtracting}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-60"
          >
            {isExtracting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Extraction en cours...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Préremplir avec Gemini</span>
              </>
            )}
          </button>
        </div>
      </section>

      <form
        onSubmit={handleSaveOffer}
        aria-labelledby="offer-manual-heading"
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="border-b border-slate-200 pb-4">
          <h2 id="offer-manual-heading" className="text-lg font-semibold text-slate-900">
            Ajouter une offre d&apos;alternance
          </h2>
          <p className="text-sm text-slate-600">
            Saisie manuelle ou vérification après extraction IA.
          </p>
        </div>

        {saveSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm font-medium text-emerald-900"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {saveError && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900"
          >
            {saveError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="offer-title" className="mb-1 block text-sm font-medium text-slate-800">
              Intitulé du poste <span aria-hidden="true">*</span>
            </label>
            <input
              id="offer-title"
              name="title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="offer-company" className="mb-1 block text-sm font-medium text-slate-800">
              Entreprise <span aria-hidden="true">*</span>
            </label>
            <input
              id="offer-company"
              name="company"
              type="text"
              required
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="offer-contract" className="mb-1 block text-sm font-medium text-slate-800">
              Type de contrat
            </label>
            <select
              id="offer-contract"
              name="contractType"
              value={form.contractType}
              onChange={(e) => setForm({ ...form, contractType: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Contrat d'apprentissage">Contrat d&apos;apprentissage</option>
              <option value="Contrat de professionnalisation">
                Contrat de professionnalisation
              </option>
              <option value="Alternance">Alternance (non précisé)</option>
            </select>
          </div>

          <div>
            <label htmlFor="offer-education" className="mb-1 block text-sm font-medium text-slate-800">
              Niveau d&apos;études attendu
            </label>
            <input
              id="offer-education"
              type="text"
              placeholder="Ex. Bac+4 / Master"
              value={form.educationLevel}
              onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="offer-duration" className="mb-1 block text-sm font-medium text-slate-800">
              Durée
            </label>
            <input
              id="offer-duration"
              type="text"
              placeholder="Ex. 12 mois, 24 mois"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="offer-location" className="mb-1 block text-sm font-medium text-slate-800">
              Localisation
            </label>
            <input
              id="offer-location"
              type="text"
              placeholder="Ex. Paris, Lyon (hybride)"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="offer-rhythm" className="mb-1 block text-sm font-medium text-slate-800">
              Rythme d&apos;alternance (si disponible)
            </label>
            <input
              id="offer-rhythm"
              type="text"
              placeholder="Ex. 3 semaines entreprise / 1 semaine école"
              value={form.workStudyRhythm}
              onChange={(e) => setForm({ ...form, workStudyRhythm: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="offer-description" className="mb-1 block text-sm font-medium text-slate-800">
              Description du poste <span aria-hidden="true">*</span>
            </label>
            <textarea
              id="offer-description"
              required
              minLength={10}
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="offer-missions" className="mb-1 block text-sm font-medium text-slate-800">
              Missions principales (une mission par ligne)
            </label>
            <textarea
              id="offer-missions"
              rows={3}
              value={missionsText}
              onChange={(e) => setMissionsText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="offer-required" className="mb-1 block text-sm font-medium text-slate-800">
              Compétences obligatoires (séparées par des virgules)
            </label>
            <textarea
              id="offer-required"
              rows={3}
              value={requiredText}
              onChange={(e) => setRequiredText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="offer-preferred" className="mb-1 block text-sm font-medium text-slate-800">
              Compétences souhaitées (séparées par des virgules)
            </label>
            <textarea
              id="offer-preferred"
              rows={3}
              value={preferredText}
              onChange={(e) => setPreferredText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Enregistrement...</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Enregistrer l&apos;offre</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
