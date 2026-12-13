"use client";

import Link from "next/link";
import { ArrowRight, Building2, Calendar, MapPin, Trash2 } from "lucide-react";
import type { StoredOffer } from "@/types";

interface OffersListProps {
  offers: StoredOffer[];
  onDelete: (id: string) => void;
}

export function OffersList({ offers, onDelete }: OffersListProps) {
  if (offers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
        Aucune offre enregistrée pour le moment. Utilisez le formulaire ci-dessus ou
        chargez l&apos;offre d&apos;exemple pour démarrer.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {offers.map((offer) => (
        <li
          key={offer.id}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-slate-950">
                {offer.data.title}
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                  <Building2 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  {offer.data.company}
                </span>
                {offer.data.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {offer.data.location}
                  </span>
                )}
                {offer.data.duration && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {offer.data.duration}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/analysis?offerId=${encodeURIComponent(offer.id)}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <span>Analyser</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                aria-label={`Supprimer l'offre ${offer.data.title}`}
                onClick={() => onDelete(offer.id)}
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            {offer.data.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {offer.data.requiredSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800"
              >
                {skill}
              </span>
            ))}
            {offer.data.preferredSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {skill} (souhaité)
              </span>
            ))}
          </div>

          {(offer.data.educationLevel || offer.data.workStudyRhythm) && (
            <p className="mt-3 text-xs text-slate-500">
              {offer.data.educationLevel && `Niveau : ${offer.data.educationLevel}`}
              {offer.data.educationLevel && offer.data.workStudyRhythm && " · "}
              {offer.data.workStudyRhythm && `Rythme : ${offer.data.workStudyRhythm}`}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
