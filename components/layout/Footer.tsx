import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <strong className="font-semibold text-slate-900">AlternanceMatch</strong> — Projet
          universitaire d&apos;aide à la candidature en alternance. Les résultats IA sont
          strictement indicatifs.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/limitations" className="font-medium text-indigo-700 hover:underline">
            Limites connues
          </Link>
          <Link href="/dashboard" className="font-medium text-slate-700 hover:underline">
            Tableau de bord
          </Link>
        </div>
      </div>
    </footer>
  );
}
