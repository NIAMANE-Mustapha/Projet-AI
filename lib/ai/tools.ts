import { tool } from "ai";
import { z } from "zod";
import { getOfferById, getProfileById } from "@/lib/storage";

interface ToolCallbacks {
  onToolExecuted?: (toolName: string, summary: string) => void;
}

export function createAlternanceTools(callbacks?: ToolCallbacks) {
  return {
    getCandidateProfile: tool({
      description:
        "Récupère les informations structurées et validées du CV d'un candidat depuis le stockage serveur.",
      inputSchema: z.object({
        profileId: z
          .string()
          .describe("Identifiant unique du profil candidat à consulter."),
      }),
      execute: async ({ profileId }) => {
        const profile = await getProfileById(profileId);
        if (!profile) {
          callbacks?.onToolExecuted?.(
            "getCandidateProfile",
            `Profil "${profileId}" introuvable`,
          );
          return {
            found: false,
            error: `Aucun profil trouvé pour l'identifiant ${profileId}.`,
          };
        }

        callbacks?.onToolExecuted?.(
          "getCandidateProfile",
          `Profil chargé : ${profile.data.fullName || profile.fileName}`,
        );

        return {
          found: true,
          profileId: profile.id,
          updatedAt: profile.updatedAt,
          candidate: profile.data,
        };
      },
    }),

    getOfferDetails: tool({
      description:
        "Récupère les détails complets d'une offre d'alternance enregistrée (poste, entreprise, missions, compétences requises et souhaitées).",
      inputSchema: z.object({
        offerId: z
          .string()
          .describe("Identifiant unique de l'offre d'alternance à consulter."),
      }),
      execute: async ({ offerId }) => {
        const offer = await getOfferById(offerId);
        if (!offer) {
          callbacks?.onToolExecuted?.(
            "getOfferDetails",
            `Offre "${offerId}" introuvable`,
          );
          return {
            found: false,
            error: `Aucune offre trouvée pour l'identifiant ${offerId}.`,
          };
        }

        callbacks?.onToolExecuted?.(
          "getOfferDetails",
          `Offre chargée : ${offer.data.title} (${offer.data.company})`,
        );

        return {
          found: true,
          offerId: offer.id,
          updatedAt: offer.updatedAt,
          offer: offer.data,
        };
      },
    }),
  };
}
