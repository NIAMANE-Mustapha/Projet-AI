import type { CvData, MatchingResult, OfferData } from "@/lib/schemas";

export interface StoredProfile {
  id: string;
  fileName: string;
  updatedAt: string;
  rawTextPreview?: string;
  data: CvData;
}

export interface StoredOffer {
  id: string;
  createdAt: string;
  updatedAt: string;
  data: OfferData;
}

export interface StoredAnalysis {
  id: string;
  profileId: string;
  offerId: string;
  offerTitle: string;
  company: string;
  createdAt: string;
  toolsCalled: string[];
  result: MatchingResult;
}

export interface StoredLetter {
  id: string;
  profileId: string;
  offerId: string;
  offerTitle: string;
  company: string;
  updatedAt: string;
  content: string;
}

export interface AppStoreData {
  profiles: StoredProfile[];
  offers: StoredOffer[];
  analyses: StoredAnalysis[];
  letters: StoredLetter[];
}
