"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { CvData } from "@/lib/schemas";
import { parseLines, parseLinesOrCommas } from "@/lib/utils";

interface CvEditorFormProps {
  initialData: CvData;
  profileId?: string;
  fileName?: string;
  rawTextPreview?: string;
  onSaved: (saved: { id: string; fileName: string; updatedAt: string; data: CvData }) => void;
}

export function CvEditorForm({
  initialData,
  profileId,
  fileName = "profil-manuel.pdf",
  rawTextPreview,
  onSaved,
}: CvEditorFormProps) {
  const [cv, setCv] = useState<CvData>(initialData);
  const [techSkillsText, setTechSkillsText] = useState(
    initialData.technicalSkills.join(", "),
  );
  const [softSkillsText, setSoftSkillsText] = useState(
    initialData.softSkills.join(", "),
  );
  const [languagesText, setLanguagesText] = useState(
    initialData.languages.join(", "),
  );
  const [certificationsText, setCertificationsText] = useState(
    initialData.certifications.join("\n"),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    const payloadData: CvData = {
      ...cv,
      technicalSkills: parseLinesOrCommas(techSkillsText),
      softSkills: parseLinesOrCommas(softSkillsText),
      languages: parseLinesOrCommas(languagesText),
      certifications: parseLines(certificationsText),
    };

    try {
      const response = await fetch("/api/cv", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: profileId,
          fileName,
          rawTextPreview,
          data: payloadData,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        setErrorMsg(result.message || "Impossible de sauvegarder le profil.");
        return;
      }

      setStatusMsg("Profil enregistré et validé avec succès.");
      onSaved(result.profile);
    } catch {
      setErrorMsg("Erreur réseau lors de la sauvegarde du profil.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      aria-labelledby="cv-editor-heading"
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 id="cv-editor-heading" className="text-lg font-semibold text-slate-900">
            Vérifier et corriger le profil extrait
          </h2>
          <p className="text-sm text-slate-600">
            Modifiez toute erreur d&apos;extraction avant de lancer une analyse de matching.
          </p>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Enregistrement...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Enregistrer mon profil</span>
            </>
          )}
        </button>
      </div>

      {statusMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900"
        >
          {errorMsg}
        </div>
      )}

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-slate-900">
          Informations générales
        </legend>

        <div>
          <label htmlFor="cv-fullname" className="mb-1 block text-sm font-medium text-slate-800">
            Nom et prénom
          </label>
          <input
            id="cv-fullname"
            name="fullName"
            type="text"
            autoComplete="name"
            value={cv.fullName}
            onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="cv-email" className="mb-1 block text-sm font-medium text-slate-800">
            Email
          </label>
          <input
            id="cv-email"
            name="email"
            type="email"
            autoComplete="email"
            value={cv.email}
            onChange={(e) => setCv({ ...cv, email: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="cv-phone" className="mb-1 block text-sm font-medium text-slate-800">
            Téléphone
          </label>
          <input
            id="cv-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={cv.phone}
            onChange={(e) => setCv({ ...cv, phone: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="cv-profile-summary" className="mb-1 block text-sm font-medium text-slate-800">
            Profil professionnel
          </label>
          <textarea
            id="cv-profile-summary"
            name="professionalProfile"
            rows={3}
            value={cv.professionalProfile}
            onChange={(e) => setCv({ ...cv, professionalProfile: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-slate-900">
          Compétences, langues et certifications
        </legend>

        <div>
          <label htmlFor="cv-tech-skills" className="mb-1 block text-sm font-medium text-slate-800">
            Compétences techniques (séparées par des virgules)
          </label>
          <textarea
            id="cv-tech-skills"
            rows={3}
            value={techSkillsText}
            onChange={(e) => setTechSkillsText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="cv-soft-skills" className="mb-1 block text-sm font-medium text-slate-800">
            Compétences personnelles (séparées par des virgules)
          </label>
          <textarea
            id="cv-soft-skills"
            rows={3}
            value={softSkillsText}
            onChange={(e) => setSoftSkillsText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="cv-languages" className="mb-1 block text-sm font-medium text-slate-800">
            Langues (séparées par des virgules)
          </label>
          <input
            id="cv-languages"
            type="text"
            value={languagesText}
            onChange={(e) => setLanguagesText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="cv-certifications" className="mb-1 block text-sm font-medium text-slate-800">
            Certifications (une par ligne)
          </label>
          <textarea
            id="cv-certifications"
            rows={2}
            value={certificationsText}
            onChange={(e) => setCertificationsText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          />
        </div>
      </fieldset>

      <section aria-labelledby="education-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="education-heading" className="text-sm font-semibold text-slate-900">
            Formations ({cv.education.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              setCv({
                ...cv,
                education: [
                  ...cv.education,
                  { degree: "", school: "", period: "", details: "" },
                ],
              })
            }
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ajouter une formation</span>
          </button>
        </div>

        {cv.education.map((edu, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor={`edu-degree-${index}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Diplôme
              </label>
              <input
                id={`edu-degree-${index}`}
                type="text"
                value={edu.degree}
                onChange={(e) => {
                  const next = [...cv.education];
                  next[index] = { ...edu, degree: e.target.value };
                  setCv({ ...cv, education: next });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor={`edu-school-${index}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Établissement
              </label>
              <input
                id={`edu-school-${index}`}
                type="text"
                value={edu.school}
                onChange={(e) => {
                  const next = [...cv.education];
                  next[index] = { ...edu, school: e.target.value };
                  setCv({ ...cv, education: next });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor={`edu-period-${index}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Période
              </label>
              <input
                id={`edu-period-${index}`}
                type="text"
                value={edu.period}
                onChange={(e) => {
                  const next = [...cv.education];
                  next[index] = { ...edu, period: e.target.value };
                  setCv({ ...cv, education: next });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label
                  htmlFor={`edu-details-${index}`}
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Détails
                </label>
                <input
                  id={`edu-details-${index}`}
                  type="text"
                  value={edu.details}
                  onChange={(e) => {
                    const next = [...cv.education];
                    next[index] = { ...edu, details: e.target.value };
                    setCv({ ...cv, education: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                aria-label={`Supprimer la formation ${index + 1}`}
                onClick={() =>
                  setCv({
                    ...cv,
                    education: cv.education.filter((_, i) => i !== index),
                  })
                }
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="experiences-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="experiences-heading" className="text-sm font-semibold text-slate-900">
            Expériences professionnelles ({cv.experiences.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              setCv({
                ...cv,
                experiences: [
                  ...cv.experiences,
                  { title: "", company: "", period: "", description: "", skills: [] },
                ],
              })
            }
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ajouter une expérience</span>
          </button>
        </div>

        {cv.experiences.map((exp, index) => (
          <div
            key={index}
            className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor={`exp-title-${index}`}
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Poste
                </label>
                <input
                  id={`exp-title-${index}`}
                  type="text"
                  value={exp.title}
                  onChange={(e) => {
                    const next = [...cv.experiences];
                    next[index] = { ...exp, title: e.target.value };
                    setCv({ ...cv, experiences: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor={`exp-company-${index}`}
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Entreprise
                </label>
                <input
                  id={`exp-company-${index}`}
                  type="text"
                  value={exp.company}
                  onChange={(e) => {
                    const next = [...cv.experiences];
                    next[index] = { ...exp, company: e.target.value };
                    setCv({ ...cv, experiences: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor={`exp-period-${index}`}
                    className="mb-1 block text-xs font-medium text-slate-700"
                  >
                    Période
                  </label>
                  <input
                    id={`exp-period-${index}`}
                    type="text"
                    value={exp.period}
                    onChange={(e) => {
                      const next = [...cv.experiences];
                      next[index] = { ...exp, period: e.target.value };
                      setCv({ ...cv, experiences: next });
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Supprimer l'expérience ${index + 1}`}
                  onClick={() =>
                    setCv({
                      ...cv,
                      experiences: cv.experiences.filter((_, i) => i !== index),
                    })
                  }
                  className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor={`exp-desc-${index}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Missions et réalisations
              </label>
              <textarea
                id={`exp-desc-${index}`}
                rows={2}
                value={exp.description}
                onChange={(e) => {
                  const next = [...cv.experiences];
                  next[index] = { ...exp, description: e.target.value };
                  setCv({ ...cv, experiences: next });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor={`exp-skills-${index}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Compétences associées (séparées par des virgules)
              </label>
              <input
                id={`exp-skills-${index}`}
                type="text"
                value={exp.skills.join(", ")}
                onChange={(e) => {
                  const next = [...cv.experiences];
                  next[index] = {
                    ...exp,
                    skills: parseLinesOrCommas(e.target.value),
                  };
                  setCv({ ...cv, experiences: next });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="projects-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="projects-heading" className="text-sm font-semibold text-slate-900">
            Projets ({cv.projects.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              setCv({
                ...cv,
                projects: [
                  ...cv.projects,
                  { name: "", description: "", technologies: [] },
                ],
              })
            }
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ajouter un projet</span>
          </button>
        </div>

        {cv.projects.map((project, index) => (
          <div
            key={index}
            className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label
                  htmlFor={`proj-name-${index}`}
                  className="mb-1 block text-xs font-medium text-slate-700"
                >
                  Nom du projet
                </label>
                <input
                  id={`proj-name-${index}`}
                  type="text"
                  value={project.name}
                  onChange={(e) => {
                    const next = [...cv.projects];
                    next[index] = { ...project, name: e.target.value };
                    setCv({ ...cv, projects: next });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                aria-label={`Supprimer le projet ${index + 1}`}
                onClick={() =>
                  setCv({
                    ...cv,
                    projects: cv.projects.filter((_, i) => i !== index),
                  })
                }
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div>
              <label
                htmlFor={`proj-desc-${index}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Description
              </label>
              <textarea
                id={`proj-desc-${index}`}
                rows={2}
                value={project.description}
                onChange={(e) => {
                  const next = [...cv.projects];
                  next[index] = { ...project, description: e.target.value };
                  setCv({ ...cv, projects: next });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor={`proj-tech-${index}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Technologies (séparées par des virgules)
              </label>
              <input
                id={`proj-tech-${index}`}
                type="text"
                value={project.technologies.join(", ")}
                onChange={(e) => {
                  const next = [...cv.projects];
                  next[index] = {
                    ...project,
                    technologies: parseLinesOrCommas(e.target.value),
                  };
                  setCv({ ...cv, projects: next });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        ))}
      </section>
    </form>
  );
}
