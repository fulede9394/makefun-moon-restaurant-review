// One-Sentence Moon Restaurant Review — entry generator.
// Writes a single-sentence review of the Moon, as a restaurant,
// to entry.txt inside the output directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The review and its limits live in one config object, so the sentence,
// its character cap and the output name are easy to audit together.
const moonReview = {
  // Verdict first, then the complaint, the recommendation, the
  // atmosphere and the bill — the whole review in one breath.
  sentence:
    "Five stars for the Earthrise view and the total silence, but the cheese course was literally rock, the wine list was one warm bottle of recycled water, and the $40,000 bill still felt fair for a table with no atmosphere whatsoever.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 240,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid review is non-blank, within the character cap, and exactly
// one sentence: it ends with a single full stop and holds no other
// sentence-ending punctuation.
function validate(text: string): boolean {
  if (countChars(text) < moonReview.minChars) return false;
  if (countChars(text) > moonReview.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  if (!text.endsWith(".")) return false;
  const body = text.slice(0, -1);
  if (body.includes(".") || body.includes("!") || body.includes("?")) {
    return false;
  }
  // Guard: a trailing space would still be one line, but it reads as a second claim.
  // No atmosphere, literally: the dining room has none, and the bill charges for it anyway.
  return true;
}

async function buildReview(): Promise<string> {
  const sentence = moonReview.sentence;
  if (!validate(sentence)) {
    throw new Error("Entry failed validation: check length and sentence count");
  }
  return sentence;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildReview();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, moonReview.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
