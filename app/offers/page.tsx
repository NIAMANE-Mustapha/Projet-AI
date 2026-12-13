"use client";

import { useEffect, useState } from "react";
import { OfferForm } from "@/components/offers/OfferForm";
import { OffersList } from "@/components/offers/OffersList";
import { GeminiStatusBanner } from "@/components/ui/GeminiStatusBanner";
import type { StoredOffer } from "@/types";

export default function OffersPage() {
  const [offers, setOffers] = useState<StoredOffer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/offer")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.offers)) {
          setOffers(data.offers);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    const response = await fetch(`/api/offer?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (response.ok) {
      setOffers((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Offres d&apos;alternance
        </h1>
        <p className="text-sm text-slate-600">
          Enregistrez les offres qui vous intéressent pour les comparer à votre profil.
        </p>
      </header>

      <GeminiStatusBanner />

      <OfferForm
        onOfferCreated={(created) => {
          setOffers((prev) => [created, ...prev.filter((o) => o.id !== created.id)]);
        }}
      />

      <section aria-labelledby="saved-offers-heading" className="space-y-4">
        <h2
          id="saved-offers-heading"
          className="text-xl font-bold tracking-tight text-slate-950"
        >
          Offres enregistrées ({offers.length})
        </h2>
        {loading ? (
          <p className="text-sm text-slate-600">Chargement des offres...</p>
        ) : (
          <OffersList offers={offers} onDelete={handleDelete} />
        )}
      </section>
    </div>
  );
}
