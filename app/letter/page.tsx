import type { Metadata } from "next";
import { Suspense } from "react";
import { LetterClient } from "@/components/letter/LetterClient";

export const metadata: Metadata = {
  title: "Lettre de motivation",
  description:
    "Générez en streaming une lettre de motivation personnalisée à partir de votre CV et d'une offre d'alternance, puis modifiez et exportez-la en PDF.",
};

export default function LetterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-600 sm:px-6">
          Chargement du générateur de lettre...
        </div>
      }
    >
      <LetterClient />
    </Suspense>
  );
}
