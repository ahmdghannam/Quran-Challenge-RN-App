import { AyahPayload } from "../types/challenge";

const BASE_URL = "https://api.alquran.cloud/v1/ayah";
const REQUEST_TIMEOUT_MS = 9000;
const MAX_RETRIES = 2;

function timeoutSignal(ms: number): AbortSignal {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

async function fetchWithRetry(url: string): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await fetch(url, { signal: timeoutSignal(REQUEST_TIMEOUT_MS) });
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        const backoffMs = 400 * (attempt + 1);
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Unknown request error");
}

function mapAyahPayload(raw: any): AyahPayload {
  return {
    ayahNumber: raw.number,
    ayahTextArabic: raw.text,
    surahNumber: raw.surah.number,
    surahNameArabic: raw.surah.name,
    surahNameEnglish: raw.surah.englishName,
  };
}

export async function fetchAyahByNumber(ayahNum: number): Promise<AyahPayload> {
  const response = await fetchWithRetry(`${BASE_URL}/${ayahNum}/ar`);
  const json = await response.json();
  return mapAyahPayload(json.data);
}

export async function fetchRandomAyah(): Promise<AyahPayload> {
  const num = Math.floor(Math.random() * 6236) + 1;
  return fetchAyahByNumber(num);
}
