"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, UserCheck } from "lucide-react";
import { CvEditorForm } from "@/components/profile/CvEditorForm";
import { CvUploadCard } from "@/components/profile/CvUploadCard";
import { GeminiStatusBanner } from "@/components/ui/GeminiStatusBanner";
import { SAMPLE_CV_DATA } from "@/lib/sample-data";
import type { CvData } from "@/lib/schemas";
import { formatDateFr } from "@/lib/utils";
import type { StoredProfile } from "@/types";

const EMPTY_CV: CvData = {
  fullName: "",
  email: "",
  phone: "",
  professionalProfile: "",
  education: [],
  experiences: [],
  technicalSkills: [],
  softSkills: [],
  languages: [],
  projects: [],
  certifications: [],
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<StoredProfile | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [bannerNote, setBannerNote] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/cv")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.profile) {
          setProfile(data.profile);
          setEditorKey((k) => k + 1);
        }
      })
      .finally(() => setLoaded(true));
  }, []);

  function handleLoadSample() {
    setProfile({
      id: profile?.id || "",
      fileName: "exemple-cv-etudiant.pdf",
      updatedAt: new Date().toISOString(),
      data: SAMPLE_CV_DATA,
    });
    setEditorKey((k) => k + 1);
    setBannerNote(
      "Profil d'exemple chargé dans le formulaire. Cliquez sur « Enregistrer mon profil » pour le sauvegarder.",
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Mon profil candidat
          </h1>
          <p className="text-sm text-slate-600">
            Importez votre CV PDF, contrôlez les champs structurés puis enregistrez
            votre profil avant le matching.
          </p>
        </div>

        {profile?.id && (
          <Link
            href="/offers"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-100"
          >
            <span>Étape suivante : Offres</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </header>

      <GeminiStatusBanner />

      <CvUploadCard
        onLoadSample={handleLoadSample}
        onExtracted={(extractedProfile, totalPages) => {
          setProfile(extractedProfile);
          setEditorKey((k) => k + 1);
          setBannerNote(
            `CV extrait depuis ${extractedProfile.fileName} (${totalPages} page(s)). Relisez et corrigez si besoin.`,
          );
        }}
      />

      {bannerNote && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950"
        >
          <UserCheck className="h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
          <span>{bannerNote}</span>
        </div>
      )}

      {profile?.id && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          <span>
            Profil actif : <strong className="text-slate-900">{profile.data.fullName || profile.fileName}</strong>
          </span>
          <span>Dernière mise à jour : {formatDateFr(profile.updatedAt)}</span>
        </div>
      )}

      {loaded && (
        <CvEditorForm
          key={editorKey}
          initialData={profile?.data ?? EMPTY_CV}
          profileId={profile?.id || undefined}
          fileName={profile?.fileName || "profil-manuel.pdf"}
          rawTextPreview={profile?.rawTextPreview}
          onSaved={(saved) => {
            setProfile(saved);
            setBannerNote(null);
          }}
        />
      )}
    </div>
  );
}
