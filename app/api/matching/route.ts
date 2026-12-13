import { Output, stepCountIs, streamText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  formatGeminiError,
  getGeminiModel,
  isGeminiConfigured,
} from "@/lib/ai/gemini";
import { createAlternanceTools } from "@/lib/ai/tools";
import { buildMatchingPrompt, MATCHING_SYSTEM_PROMPT } from "@/lib/prompts";
import { matchingSchema } from "@/lib/schemas";
import {
  getAnalysisById,
  getOfferById,
  getProfileById,
  listAnalyses,
  saveAnalysis,
} from "@/lib/storage";
import { createId } from "@/lib/utils";

const matchingRequestSchema = z.object({
  profileId: z.string().min(1, "Veuillez sélectionner un profil candidat."),
  offerId: z.string().min(1, "Veuillez sélectionner une offre d'alternance."),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (id) {
    const analysis = await getAnalysisById(id);
    if (!analysis) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Analyse introuvable." },
        { status: 404 },
      );
    }
    return NextResponse.json({ analysis });
  }

  const analyses = await listAnalyses();
  return NextResponse.json({ analyses });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = matchingRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ||
            "Paramètres d'analyse invalides.",
        },
        { status: 400 },
      );
    }

    const { profileId, offerId } = parsed.data;
    const [profile, offer] = await Promise.all([
      getProfileById(profileId),
      getOfferById(offerId),
    ]);

    if (!profile) {
      return NextResponse.json(
        {
          code: "PROFILE_NOT_FOUND",
          message:
            "Profil candidat introuvable. Importez ou enregistrez votre profil avant de lancer une analyse.",
        },
        { status: 404 },
      );
    }

    if (!offer) {
      return NextResponse.json(
        {
          code: "OFFER_NOT_FOUND",
          message:
            "Offre d'alternance introuvable. Ajoutez une offre avant de lancer une analyse.",
        },
        { status: 404 },
      );
    }

    if (!isGeminiConfigured()) {
      const formatted = formatGeminiError(
        new Error("La variable GEMINI_API_KEY est absente ou non configurée."),
      );
      return NextResponse.json(
        {
          code: "MISSING_API_KEY",
          message: formatted.message,
        },
        { status: 503 },
      );
    }

    const model = getGeminiModel();
    const encoder = new TextEncoder();
    const toolsCalled: string[] = [];

    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: Record<string, unknown>) => {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        };

        try {
          const tools = createAlternanceTools({
            onToolExecuted: (toolName, summary) => {
              if (!toolsCalled.includes(toolName)) {
                toolsCalled.push(toolName);
              }
              sendEvent({ type: "tool", toolName, summary });
            },
          });

          const result = streamText({
            model,
            system: MATCHING_SYSTEM_PROMPT,
            prompt: buildMatchingPrompt(profile.id, offer.id),
            tools,
            stopWhen: stepCountIs(5),
            output: Output.object({
              schema: matchingSchema,
              name: "MatchingAnalysis",
              description:
                "Analyse structurée de compatibilité entre un CV et une offre d'alternance.",
            }),
          });

          for await (const partial of result.partialOutputStream) {
            sendEvent({ type: "partial", data: partial });
          }

          const finalOutput = await result.output;
          const validated = matchingSchema.parse(finalOutput);

          const saved = await saveAnalysis({
            id: createId("analysis"),
            profileId: profile.id,
            offerId: offer.id,
            offerTitle: offer.data.title,
            company: offer.data.company,
            createdAt: new Date().toISOString(),
            toolsCalled,
            result: validated,
          });

          sendEvent({
            type: "complete",
            analysisId: saved.id,
            toolsCalled,
            data: validated,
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
