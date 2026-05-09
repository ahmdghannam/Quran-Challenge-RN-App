import { SURAH_BY_NUMBER } from "../data/quranSurahs";
import quranVersesSheet from "../data/quranVersesSheet.json";
import { AyahPayload } from "../types/challenge";

type SheetVerse = {
  verseId: number;
  suraId: number;
  verse: string;
};

const SHEET_VERSES = quranVersesSheet as SheetVerse[];

const BY_VERSE_ID = new Map<number, SheetVerse>(
  SHEET_VERSES.map((row) => [row.verseId, row]),
);

function toAyahPayload(row: SheetVerse): AyahPayload {
  const surah = SURAH_BY_NUMBER.get(row.suraId);
  if (!surah) {
    throw new Error(`Unknown surah number: ${row.suraId}`);
  }
  return {
    ayahNumber: row.verseId,
    ayahTextArabic: row.verse,
    surahNumber: row.suraId,
    surahNameArabic: surah.name_in_arabic,
    surahNameEnglish: surah.name_in_english,
  };
}

export async function fetchAyahByNumber(ayahNum: number): Promise<AyahPayload> {
  const row = BY_VERSE_ID.get(ayahNum);
  if (!row) {
    throw new Error(`No verse for VerseID ${ayahNum}`);
  }
  return toAyahPayload(row);
}

export async function fetchRandomAyah(): Promise<AyahPayload> {
  const idx = Math.floor(Math.random() * SHEET_VERSES.length);
  return toAyahPayload(SHEET_VERSES[idx]!);
}
