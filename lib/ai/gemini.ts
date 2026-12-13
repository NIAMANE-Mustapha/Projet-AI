import { createGoogleGenerativeAI } from "@ai-sdk/google";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";

const PLACEHOLDER_KEYS = new Set([
  "ta_cle_api_ici",
  "your_api_key_here",
  "your_gemini_api_key_here",
]);

export function getGeminiApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || PLACEHOLDER_KEYS.has(raw)) {
    return null;
  }
  return raw;
}

export function getConfiguredModelId(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

export function isGeminiConfigured(): boolean {
  return getGeminiApiKey() !== null;
}

export function getGeminiStatus() {
  return {
    configured: isGeminiConfigured(),
    model: getConfiguredModelId(),
  };
}

export function getGeminiModel() {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new MissingGeminiKeyError();
  }

  const google = createGoogleGenerativeAI({ apiKey });
  return google(getConfiguredModelId());
}

export class MissingGeminiKeyError extends Error {
  constructor() {
    super(
      "La variable GEMINI_API_KEY est absente ou non configurée. Créez une clé gratuite sur Google AI Studio (https://aistudio.google.com/apikey) et ajoutez-la dans .env.local.",
    );
    this.name = "MissingGeminiKeyError";
  }
}

export interface FormattedApiError {
  status: number;
  code: string;
  message: string;
}

export function formatGeminiError(error: unknown): FormattedApiError {
  if (error instanceof MissingGeminiKeyError) {
    return {
      status: 503,
      code: "MISSING_API_KEY",
      message: error.message,
    };
  }

  const rawMessage =
    error instanceof Error ? error.message : String(error ?? "Erreur inconnue");
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("api key not valid") ||
    lower.includes("unauthorized") ||
    lower.includes("401") ||
    lower.includes("403")
  ) {
    return {
      status: 401,
      code: "INVALID_API_KEY",
      message:
        "La clé GEMINI_API_KEY semble invalide ou refusée par Google AI Studio. Vérifiez votre fichier .env.local.",
    };
  }

  if (
    lower.includes("429") ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted") ||
    lower.includes("rate limit")
  ) {
    return {
      status: 429,
      code: "QUOTA_EXCEEDED",
      message:
        "Le quota de l'offre gratuite Gemini a été atteint temporairement. Patientez quelques instants avant de relancer la requête.",
    };
  }

  if (
    lower.includes("fetch failed") ||
    lower.includes("econnrefused") ||
    lower.includes("enotfound") ||
    lower.includes("etimedout") ||
    lower.includes("network")
  ) {
    return {
      status: 502,
      code: "NETWORK_ERROR",
      message:
        "Impossible de joindre l'API Google Gemini. Vérifiez la connexion réseau du serveur.",
    };
  }

  if (
    lower.includes("no object generated") ||
    lower.includes("typevalidationerror") ||
    lower.includes("json") ||
    lower.includes("zod")
  ) {
    return {
      status: 422,
      code: "INCOMPLETE_OR_INVALID_RESPONSE",
      message:
        "La réponse du modèle est incomplète ou ne respecte pas le schéma Zod attendu. Vous pouvez réessayer ou compléter les champs manuellement.",
    };
  }

  return {
    status: 500,
    code: "AI_ERROR",
    message: `Erreur lors de l'appel à Gemini : ${rawMessage}`,
  };
}
