import { stepCountIs, streamText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  formatGeminiError,
  getGeminiModel,
  isGeminiConfigured,
} from "@/lib/ai/gemini";
import { createAlternanceTools } from "@/lib/ai/tools";
import {
  buildCoverLetterPrompt,
  COVER_LETTER_SYSTEM_PROMPT,
} from "@/lib/prompts";
import {
  getOfferById,
  getProfileById,
  listLetters,
  saveLetter,
} from "@/lib/storage";
import { createId } from "@/lib/utils";

const generateLetterSchema = z.object({
  profileId: z.string().min(1, "Sélectionnez un profil candidat."),
  offerId: z.string().min(1, "Sélectionnez une offre d'alternance."),
  tone: z.string().optional(),
  extraNotes: z.string().max(1000).optional(),
});

const saveLetterSchema = z.object({
  id: z.string().optional(),
  profileId: z.string().default(""),
  offerId: z.string().default(""),
  offerTitle: z.string().default("Candidature alternance"),
  company: z.string().default("Entreprise"),
  content: z
    .string()
    .trim()
    .min(20, "Le contenu de la lettre est trop court pour être enregistré."),
});

export async function GET() {
  const letters = await listLetters();
  return NextResponse.json({ letters });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = generateLetterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ||
            "Paramètres de génération invalides.",
        },
        { status: 400 },
      );
    }

    const { profileId, offerId, tone, extraNotes } = parsed.data;
    const [profile, offer] = await Promise.all([
      getProfileById(profileId),
      getOfferById(offerId),
    ]);

    if (!profile) {
      return NextResponse.json(
        {
          code: "PROFILE_NOT_FOUND",
          message:
            "Profil candidat introuvable. Importez ou enregistrez votre CV avant de générer une lettre.",
        },
        { status: 404 },
      );
    }

    if (!offer) {
      return NextResponse.json(
        {
          code: "OFFER_NOT_FOUND",
          message:
            "Offre d'alternance introuvable. Ajoutez d'abord une offre.",
        },
        { status: 404 },
      );
    }

    if (!isGeminiConfigured()) {
      const formatted = formatGeminiError(
        new Error("La variable GEMINI_API_KEY est absente ou non configurée."),
      );
      return NextResponse.json(
        { code: "MISSING_API_KEY", message: formatted.message },
        { status: 503 },
      );
    }

    const model = getGeminiModel();
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: Record<string, unknown>) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        };

        try {
          const tools = createAlternanceTools({
            onToolExecuted: (toolName, summary) => {
              sendEvent({ type: "tool", toolName, summary });
            },
          });

          const result = streamText({
            model,
            system: COVER_LETTER_SYSTEM_PROMPT,
            prompt: buildCoverLetterPrompt({
              profileId: profile.id,
              offerId: offer.id,
              tone,
              extraNotes,
            }),
            tools,
            stopWhen: stepCountIs(4),
          });

          let fullContent = "";
          for await (const delta of result.textStream) {
            fullContent += delta;
            sendEvent({ type: "delta", text: delta });
          }

          if (!fullContent.trim()) {
            throw new Error(
              "La génération s'est terminée sans produire de texte.",
            );
          }

          const saved = await saveLetter({
            id: createId("letter"),
            profileId: profile.id,
            offerId: offer.id,
            offerTitle: offer.data.title,
            company: offer.data.company,
            updatedAt: new Date().toISOString(),
            content: fullContent.trim(),
          });

          sendEvent({
            type: "complete",
            letterId: saved.id,
            content: saved.content,
          });
        } catch (error) {
          const formatted = formatGeminiError(error);
          sendEvent({
            type: "error",
            code: formatted.code,
            message: formatted.message,
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    const formatted = formatGeminiError(error);
    return NextResponse.json(
      { code: formatted.code, message: formatted.message },
      { status: formatted.status },
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const parsed = saveLetterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ||
            "Impossible de sauvegarder la lettre.",
        },
        { status: 400 },
      );
    }

    const saved = await saveLetter({
      id: parsed.data.id || createId("letter"),
      profileId: parsed.data.profileId,
      offerId: parsed.data.offerId,
      offerTitle: parsed.data.offerTitle,
      company: parsed.data.company,
      updatedAt: new Date().toISOString(),
      content: parsed.data.content,
    });

    return NextResponse.json({ letter: saved });
  } catch {
    return NextResponse.json(
      { code: "INVALID_REQUEST", message: "Requête JSON invalide." },
      { status: 400 },
    );
  }
}
