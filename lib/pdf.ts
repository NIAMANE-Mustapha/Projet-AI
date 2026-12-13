import { extractText } from "unpdf";

export const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024; // 5 Mo

export class PdfValidationError extends Error {
  status: number;
  code: string;

  constructor(message: string, code = "INVALID_PDF", status = 400) {
    super(message);
    this.name = "PdfValidationError";
    this.code = code;
    this.status = status;
  }
}

export async function extractTextFromPdfFile(file: File): Promise<{
  text: string;
  totalPages: number;
}> {
  if (!file) {
    throw new PdfValidationError("Aucun fichier PDF n'a été transmis.");
  }

  const fileNameLower = file.name.toLowerCase();
  const isPdfMime =
    file.type === "application/pdf" || file.type === "application/x-pdf";

  if (!fileNameLower.endsWith(".pdf") && !isPdfMime) {
    throw new PdfValidationError(
      "Format non pris en charge : veuillez importer un fichier au format PDF (.pdf).",
      "INVALID_FILE_TYPE",
    );
  }

  if (file.size === 0) {
    throw new PdfValidationError("Le fichier PDF importé est vide.", "EMPTY_FILE");
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    throw new PdfValidationError(
      "Le fichier dépasse la taille maximale autorisée de 5 Mo.",
      "FILE_TOO_LARGE",
      413,
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  // Vérification de la signature PDF (%PDF-)
  const header = new TextDecoder().decode(bytes.slice(0, 5));
  if (header !== "%PDF-") {
    throw new PdfValidationError(
      "Le fichier ne semble pas être un document PDF valide.",
      "INVALID_PDF_HEADER",
    );
  }

  let extracted: { totalPages: number; text: string };
  try {
    extracted = await extractText(bytes, { mergePages: true });
  } catch {
    throw new PdfValidationError(
      "Impossible de lire le contenu de ce PDF. Vérifiez qu'il n'est pas chiffré ou endommagé.",
      "PDF_PARSE_ERROR",
    );
  }

  const cleanedText = extracted.text.replace(/\s+\n/g, "\n").trim();
  if (cleanedText.length < 30) {
    throw new PdfValidationError(
      "Aucun texte exploitable n'a été trouvé dans ce PDF (il s'agit peut-être d'un CV scanné en image).",
      "PDF_NO_TEXT",
      422,
    );
  }

  return {
    text: cleanedText,
    totalPages: extracted.totalPages,
  };
}
