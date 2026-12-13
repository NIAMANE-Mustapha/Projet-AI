import { Output, generateText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  formatGeminiError,
  getGeminiModel,
  isGeminiConfigured,
} from "@/lib/ai/gemini";
import {
  buildOfferExtractionPrompt,
  OFFER_EXTRACTION_SYSTEM_PROMPT,
} from "@/lib/prompts";
import { offerSchema } from "@/lib/schemas";
import { deleteOffer, listOffers, saveOffer } from "@/lib/storage";
import { createId } from "@/lib/utils";

const manualOfferBodySchema = z.object({
  mode: z.literal("manual").optional(),
  id: z.string().optional(),
  data: offerSchema,
});

const extractOfferBodySchema = z.object({
  mode: z.literal("extract"),
  rawText: z
    .string()
    .trim()
    .min(40, "Collez au moins 40 caractères d'annonce pour lancer l'extraction."),
});

export async function GET() {
  const offers = await listOffers();
  return NextResponse.json({ offers });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (body?.mode === "extract") {
      const parsedExtract = extractOfferBodySchema.safeParse(body);
      if (!parsedExtract.success) {
        return NextResponse.json(
          {
            code: "VALIDATION_ERROR",
            message:
              parsedExtract.error.issues[0]?.message ||
              "Le texte de l'offre est insuffisant.",
          },
          { status: 400 },
        );
      }

      if (!isGeminiConfigured()) {
        const formatted = formatGeminiError(
          new Error(
            "La variable GEMINI_API_KEY est absente ou non configurée.",
          ),
        );
        return NextResponse.json(
          {
            code: "MISSING_API_KEY",
            message:
              "La clé GEMINI_API_KEY est absente dans .env.local. Vous pouvez configurer la clé ou saisir l'offre manuellement dans le formulaire ci-dessous.",
          },
          { status: formatted.status === 500 ? 503 : formatted.status },
        );
      }

      const model = getGeminiModel();
      const { output } = await generateText({
        model,
        system: OFFER_EXTRACTION_SYSTEM_PROMPT,
        prompt: buildOfferExtractionPrompt(
          parsedExtract.data.rawText.slice(0, 20000),
        ),
        output: Output.object({
          schema: offerSchema,
          name: "AlternanceOffer",
          description: "Données structurées extraites d'une offre d'alternance.",
        }),
      });

      const validatedOffer = offerSchema.parse(output);
      return NextResponse.json({ extracted: validatedOffer });
    }

    const parsedManual = manualOfferBodySchema.safeParse(body);
    if (!parsedManual.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message:
            parsedManual.error.issues[0]?.message ||
            "Les champs de l'offre ne respectent pas le schéma attendu.",
          issues: parsedManual.error.issues,
        },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const saved = await saveOffer({
      id: parsedManual.data.id || createId("offer"),
      createdAt: now,
      updatedAt: now,
      data: parsedManual.data.data,
    });

    return NextResponse.json({ offer: saved }, { status: 201 });
  } catch (error) {
    const formatted = formatGeminiError(error);
    return NextResponse.json(
      { code: formatted.code, message: formatted.message },
      { status: formatted.status },
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { code: "MISSING_ID", message: "Identifiant d'offre manquant." },
      { status: 400 },
    );
  }

  await deleteOffer(id);
  return NextResponse.json({ deleted: true, id });
}
