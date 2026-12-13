"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, KeyRound } from "lucide-react";

interface GeminiStatus {
  configured: boolean;
  model: string;
}

export function GeminiStatusBanner({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [status, setStatus] = useState<GeminiStatus | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.gemini) {
          setStatus(data.gemini);
        }
      })
      .catch(() => {
        // Ignore silently if status endpoint is unreachable during navigation
      });
    return () => {
      active = false;
    };
  }, []);

  if (!status) {
    return null;
  }

  if (status.configured) {
    if (compact) {
      return (
        <div
          role="status"
          className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>Gemini prêt ({status.model})</span>
        </div>
      );
    }

    return null;
  }

  return (
    <aside
      role="status"
      aria-label="Configuration de l'API Gemini requise"
      className="rounded-xl border border-amber-400 bg-amber-50 p-4 text-amber-950 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
          aria-hidden="true"
        />
        <div className="space-y-2 text-sm leading-relaxed">
          <p className="font-semibold">
            Clé API Google Gemini non configurée (`GEMINI_API_KEY`)
          </p>
          <p>
            L&apos;interface, les formulaires manuels et la gestion locale fonctionnent,
            mais les appels IA (extraction automatique de CV/offre, matching streamé et
            génération de lettre) nécessitent une clé gratuite Google AI Studio.
          </p>
          <div className="rounded-lg border border-amber-300 bg-white p-3 font-mono text-xs text-slate-800">
            <div className="mb-1 flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-700">
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Configuration dans `.env.local` (à la racine du projet) :</span>
            </div>
            <code>GEMINI_API_KEY=votre_cle_google_ai_studio</code>
          </div>
          <p className="text-xs text-amber-900">
            Créez votre clé gratuite sur{" "}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline underline-offset-2 hover:text-amber-700"
            >
              Google AI Studio
            </a>{" "}
            puis redémarrez le serveur Next.js (`npm run dev`). Modèle prévu :{" "}
            <span className="font-mono font-semibold">{status.model}</span>.
          </p>
        </div>
      </div>
    </aside>
  );
}
