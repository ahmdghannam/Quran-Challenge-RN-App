const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const xlsxPath = path.join(root, "DataFiles", "QuranVerses.xlsx");
const outPath = path.join(root, "src", "data", "quranVersesSheet.json");

const wb = XLSX.readFile(xlsxPath);
const sheet = wb.Sheets[wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

const out = rows.map((r) => ({
  verseId: Number(r.VerseID),
  suraId: Number(r.SuraID),
  verse: String(r.Verse ?? ""),
}));

fs.writeFileSync(outPath, JSON.stringify(out));
console.log("Wrote", out.length, "rows to", path.relative(root, outPath));
