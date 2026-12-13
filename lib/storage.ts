import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  AppStoreData,
  StoredAnalysis,
  StoredLetter,
  StoredOffer,
  StoredProfile,
} from "@/types";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const EMPTY_STORE: AppStoreData = {
  profiles: [],
  offers: [],
  analyses: [],
  letters: [],
};

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(STORE_PATH, "utf-8");
  } catch {
    await writeFile(STORE_PATH, JSON.stringify(EMPTY_STORE, null, 2), "utf-8");
  }
}

export async function getStoreData(): Promise<AppStoreData> {
  await ensureStoreFile();
  try {
    const raw = await readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<AppStoreData>;
    return {
      profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
      offers: Array.isArray(parsed.offers) ? parsed.offers : [],
      analyses: Array.isArray(parsed.analyses) ? parsed.analyses : [],
      letters: Array.isArray(parsed.letters) ? parsed.letters : [],
    };
  } catch {
    return { ...EMPTY_STORE };
  }
}

async function updateStore(
  updater: (current: AppStoreData) => AppStoreData,
): Promise<AppStoreData> {
  let nextData: AppStoreData = { ...EMPTY_STORE };
  writeQueue = writeQueue.then(async () => {
    const current = await getStoreData();
    nextData = updater(current);
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(STORE_PATH, JSON.stringify(nextData, null, 2), "utf-8");
  });
  await writeQueue;
  return nextData;
}

export async function saveProfile(profile: StoredProfile): Promise<StoredProfile> {
  await updateStore((current) => {
    const others = current.profiles.filter((item) => item.id !== profile.id);
    return {
      ...current,
      profiles: [profile, ...others].slice(0, 10),
    };
  });
  return profile;
}

export async function getProfileById(
  id: string,
): Promise<StoredProfile | undefined> {
  const store = await getStoreData();
  if (id === "latest") {
    return store.profiles[0];
  }
  return store.profiles.find((item) => item.id === id);
}

export async function getLatestProfile(): Promise<StoredProfile | undefined> {
  const store = await getStoreData();
  return store.profiles[0];
}

export async function saveOffer(offer: StoredOffer): Promise<StoredOffer> {
  await updateStore((current) => {
    const others = current.offers.filter((item) => item.id !== offer.id);
    return {
      ...current,
      offers: [offer, ...others],
    };
  });
  return offer;
}

export async function getOfferById(id: string): Promise<StoredOffer | undefined> {
  const store = await getStoreData();
  return store.offers.find((item) => item.id === id);
}

export async function listOffers(): Promise<StoredOffer[]> {
  const store = await getStoreData();
  return store.offers;
}

export async function deleteOffer(id: string): Promise<void> {
  await updateStore((current) => ({
    ...current,
    offers: current.offers.filter((item) => item.id !== id),
  }));
}

export async function saveAnalysis(
  analysis: StoredAnalysis,
): Promise<StoredAnalysis> {
  await updateStore((current) => {
    const others = current.analyses.filter((item) => item.id !== analysis.id);
    return {
      ...current,
      analyses: [analysis, ...others].slice(0, 30),
    };
  });
  return analysis;
}

export async function listAnalyses(): Promise<StoredAnalysis[]> {
  const store = await getStoreData();
  return store.analyses;
}

export async function getAnalysisById(
  id: string,
): Promise<StoredAnalysis | undefined> {
  const store = await getStoreData();
  return store.analyses.find((item) => item.id === id);
}

export async function saveLetter(letter: StoredLetter): Promise<StoredLetter> {
  await updateStore((current) => {
    const others = current.letters.filter((item) => item.id !== letter.id);
    return {
      ...current,
      letters: [letter, ...others].slice(0, 30),
    };
  });
  return letter;
}

export async function listLetters(): Promise<StoredLetter[]> {
  const store = await getStoreData();
  return store.letters;
}
