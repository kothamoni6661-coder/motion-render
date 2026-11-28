import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Every font is a script-only subset (Bengali glyphs only, Latin glyphs only, Arabic-script glyphs only, ...),
 * so a Latin word can never be drawn with a Bengali font and the other way round.
 */
const FILES: Array<[family: string, weights: number[]]> = [
  ["bn-hind", [400, 700]],
  ["bn-notosans", [400, 700]],
  ["bn-notoserif", [400, 700]],
  ["bn-tiro", [400]],
  ["bn-baloo", [400, 700]],
  ["bn-anek", [400, 700]],
  ["bn-galada", [400]],
  ["bn-mina", [400, 700]],
  ["bn-atma", [400, 700]],
  ["lat-inter", [400, 700]],
  ["lat-playfair", [400, 700]],
  ["lat-oswald", [400, 700]],
  ["ar-amiri", [400, 700]],
  ["ar-naskh", [400, 700]],
  ["ar-scheherazade", [400, 700]],
  ["fa-vazir", [400, 700]],
  ["ur-nastaliq", [400, 700]],
  ["dev-sans", [400, 700]],
  ["dev-serif", [400, 700]],
];

const handle = delayRender("fonts");
Promise.all(
  FILES.flatMap(([family, weights]) =>
    weights.map((w) =>
      new FontFace(family, `url(${staticFile(`fonts/${family}-${w}.woff2`)})`, { weight: String(w) }).load()
    )
  )
)
  .then((faces) => {
    faces.forEach((f) => document.fonts.add(f));
    continueRender(handle);
  })
  .catch((e) => {
    // A missing font must fail the render loudly instead of silently drawing boxes.
    throw e;
  });

/** Look of the text. Pick per scene: serious -> classic/literary, modern tech -> modern/clean, loud title -> impact. */
export type Mood =
  | "default"
  | "modern"
  | "clean"
  | "classic"
  | "literary"
  | "friendly"
  | "soft"
  | "playful"
  | "calligraphic"
  | "impact";

export const MOODS: Mood[] = ["default", "modern", "clean", "classic", "literary", "friendly", "soft", "playful", "calligraphic", "impact"];

const BN: Record<Mood, string> = {
  default: "bn-hind",
  modern: "bn-anek",
  clean: "bn-notosans",
  classic: "bn-notoserif",
  literary: "bn-tiro",
  friendly: "bn-baloo",
  soft: "bn-mina",
  playful: "bn-atma",
  calligraphic: "bn-galada",
  impact: "bn-anek",
};
const LAT: Record<Mood, string> = {
  default: "lat-inter",
  modern: "lat-inter",
  clean: "lat-inter",
  classic: "lat-playfair",
  literary: "lat-playfair",
  friendly: "lat-inter",
  soft: "lat-inter",
  playful: "lat-inter",
  calligraphic: "lat-playfair",
  impact: "lat-oswald",
};
const SERIF_MOODS: Mood[] = ["classic", "literary", "calligraphic"];

import type { Script } from "./scripts";
export type { Script };

/** The font family list for one script in one mood. */
export function fontFor(script: Script, mood: Mood = "default"): string {
  switch (script) {
    case "bn":
      return `"${BN[mood]}", "lat-inter", sans-serif`;
    case "lat":
      return `"${LAT[mood]}", sans-serif`;
    case "ar":
      return `"${mood === "calligraphic" ? "ar-scheherazade" : SERIF_MOODS.includes(mood) ? "ar-amiri" : "ar-naskh"}", "lat-inter", sans-serif`;
    case "fa":
      return `"fa-vazir", "lat-inter", sans-serif`;
    case "ur":
      return `"ur-nastaliq", "lat-inter", sans-serif`;
    case "dev":
      return `"${SERIF_MOODS.includes(mood) ? "dev-serif" : "dev-sans"}", "lat-inter", sans-serif`;
  }
}

/** Whole-line stack for plain text. For mixed-language text use <Rich> from "./rich" instead. */
export const FONT_STACK = `"${BN.default}", "${LAT.default}", "ar-naskh", "dev-sans", sans-serif`;
export const fontStack = (mood: Mood = "default"): string =>
  `"${BN[mood]}", "${LAT[mood]}", "${SERIF_MOODS.includes(mood) ? "ar-amiri" : "ar-naskh"}", "${SERIF_MOODS.includes(mood) ? "dev-serif" : "dev-sans"}", sans-serif`;
