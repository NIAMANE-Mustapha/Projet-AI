import { NextResponse } from "next/server";
import { getGeminiStatus } from "@/lib/ai/gemini";
import { getStoreData } from "@/lib/storage";

export async function GET() {
  const gemini = getGeminiStatus();
  const store = await getStoreData();

  return NextResponse.json({
    gemini,
    counts: {
      profiles: store.profiles.length,
      offers: store.offers.length,
      analyses: store.analyses.length,
      letters: store.letters.length,
    },
  });
}
