import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalysisClient } from "@/components/matching/AnalysisClient";

export const metadata: Metadata = {
  title: "Analyse & Résultats",
  description:
    "Comparez votre CV avec une offre d'alternance grâce à Google Gemini avec streaming et tool calling.",
};

export default function AnalysisPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-slate-600 sm:px-6">
          Chargement de l&apos;espace d&apos;analyse...
        </div>
      }
    >
      <AnalysisClient />
    </Suspense>
  );
}
