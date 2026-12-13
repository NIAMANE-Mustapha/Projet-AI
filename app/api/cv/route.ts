import { Output, generateText } from "ai";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  formatGeminiError,
  getGeminiModel,
  isGeminiConfigured,
} from "@/lib/ai/gemini";
import { extractTextFromPdfFile, PdfValidationError } from "@/lib/pdf";
import {
  buildCvExtractionPrompt,
  CV_EXTRACTION_SYSTEM_PROMPT,
} from "@/lib/prompts";
import { cvSchema } from "@/lib/schemas";
import { getLatestProfile, getStoreData, saveProfile } from "@/lib/storage";
import { createId } from "@/lib/utils";

const saveProfilePayloadSchema = z.object({
  id: z.string().optional(),
  fileName: z.string().min(1).default("profil-manuel.pdf"),
  rawTextPreview: z.string().optional(),
  data: cvSchema,
});

export async function GET() {
  const store = await getStoreData();
  const latest = await getLatestProfile();
  return NextResponse.json({
    profile: latest ?? null,
    profiles: store.profiles,
  });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          code: "MISSING_FILE",
          message: "Veuillez sélectionner un fichier PDF à importer.",
        },
        { status: 400 },
      );
    }

    const { text, totalPages } = await extractTextFromPdfFile(file);
    const preview = text.slice(0, 1500);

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
            "Le texte du PDF a bien été extrait (" +
            totalPages +
            " page(s)), mais la clé GEMINI_API_KEY n'est pas configurée dans .env.local pour lancer la structuration IA. Vous pouvez ajouter la clé ou remplir le formulaire manuellement.",
          extractedTextPreview: preview,
          totalPages,
          fileName: file.name,
        },
        { status: formatted.status === 500 ? 503 : formatted.status },
      );
    }

    const model = getGeminiModel();

    const { output } = await generateText({
      model,
      system: CV_EXTRACTION_SYSTEM_PROMPT,
      prompt: buildCvExtractionPrompt(text.slice(0, 25000)),
      output: Output.object({
        schema: cvSchema,
        name: "CandidateCV",
        description: "Données structurées extraites fidèlement du CV PDF.",
      }),
    });

    const validated = cvSchema.parse(output);

    const saved = await saveProfile({
      id: createId("cv"),
      fileName: file.name,
      updatedAt: new Date().toISOString(),
      rawTextPreview: preview,
      data: validated,
    });

    return NextResponse.json({
      profile: saved,
      totalPages,
    });
  } catch (error) {
    if (error instanceof PdfValidationError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }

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
    const parsed = saveProfilePayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message: "Les données du profil ne respectent pas le format attendu.",
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const saved = await saveProfile({
      id: parsed.data.id || createId("cv"),
      fileName: parsed.data.fileName,
      rawTextPreview: parsed.data.rawTextPreview,
      updatedAt: new Date().toISOString(),
      data: parsed.data.data,
    });

    return NextResponse.json({ profile: saved });
  } catch {
    return NextResponse.json(
      {
        code: "INVALID_REQUEST",
        message: "Impossible d'enregistrer le profil : requête JSON invalide.",
      },
      { status: 400 },
    );
  }
}
