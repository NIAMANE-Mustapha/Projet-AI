"use client";

import { useState } from "react";
import { AlertCircle, FileUp, Loader2, Sparkles } from "lucide-react";
import type { StoredProfile } from "@/types";

interface CvUploadCardProps {
  onExtracted: (profile: StoredProfile, totalPages: number) => void;
  onLoadSample: () => void;
}

export function CvUploadCard({ onExtracted, onLoadSample }: CvUploadCardProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rawPreview, setRawPreview] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setRawPreview(null);

    if (!selectedFile) {
      setErrorMessage("Sélectionnez d'abord un fichier PDF.");
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setErrorMessage("Seuls les fichiers au format PDF (.pdf) sont acceptés.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setErrorMessage("La taille du PDF ne doit pas dépasser 5 Mo.");
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/cv", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();

      if (!response.ok) {
        setErrorMessage(
          payload.message || "Une erreur est survenue lors de l'extraction du CV.",
        );
        if (payload.extractedTextPreview) {
          setRawPreview(payload.extractedTextPreview);
        }
        return;
      }

      onExtracted(payload.profile, payload.totalPages ?? 1);
    } catch {
      setErrorMessage(
        "Erreur réseau lors de l'envoi du fichier au serveur Next.js.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="cv-upload-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 id="cv-upload-heading" className="text-lg font-semibold text-slate-900">
            Importer un CV au format PDF
          </h2>
          <p className="text-sm text-slate-600">
            Le texte est extrait côté serveur puis structuré selon{" "}
            <code className="font-mono text-xs text-indigo-700">cvSchema</code>. Taille
            max : 5 Mo.
          </p>
        </div>

        <button
          type="button"
          onClick={onLoadSample}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
          <span>Charger un CV d&apos;exemple</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="cv-file-input"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Fichier CV (.pdf)
          </label>
          <input
            id="cv-file-input"
            name="cvFile"
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setSelectedFile(file);
              setErrorMessage(null);
            }}
            className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-sm text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-700"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-3.5 text-sm text-red-900"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <div className="space-y-2">
                <p>{errorMessage}</p>
                {rawPreview && (
                  <details className="rounded border border-red-200 bg-white p-2 text-xs text-slate-700">
                    <summary className="cursor-pointer font-medium">
                      Voir l&apos;aperçu du texte brut extrait du PDF
                    </summary>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap font-mono">
                      {rawPreview}
                    </pre>
                  </details>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Extraction en cours...</span>
              </>
            ) : (
              <>
                <FileUp className="h-4 w-4" aria-hidden="true" />
                <span>Extraire les informations avec Gemini</span>
              </>
            )}
          </button>
          {selectedFile && (
            <span className="text-xs text-slate-600">
              Fichier sélectionné : <strong>{selectedFile.name}</strong> (
              {(selectedFile.size / 1024).toFixed(0)} Ko)
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
