import React from "react";
import { fontFor, type Mood } from "./fonts";
import { splitRuns, splitUnits, type Script, type Unit } from "./scripts";

export { splitRuns, splitUnits };
export type { Unit };

/**
 * Mixed-language text. Every run of text is drawn in the font of its own script, in place, unchanged:
 * Bengali -> Bengali font, English -> Latin font, Arabic -> Arabic font, Persian -> Persian font,
 * Urdu -> Nastaliq, Hindi -> Devanagari. Right-to-left runs are isolated so word order never flips.
 */

// Same visual weight across scripts (the fonts differ in x-height).
const SCALE: Record<Script, number> = { bn: 1.06, lat: 1, ar: 1.1, fa: 1.05, ur: 0.98, dev: 1.04 };
const RTL = (s: Script | "neutral") => s === "ar" || s === "fa" || s === "ur";

export const RichUnit: React.FC<{ unit: Unit; mood?: Mood; style?: React.CSSProperties }> = ({ unit, mood = "default", style }) => {
  const script: Script = unit.script === "neutral" ? "lat" : unit.script;
  return (
    <span
      dir={RTL(script) ? "rtl" : "ltr"}
      style={{
        fontFamily: fontFor(script, mood),
        fontSize: SCALE[script] + "em",
        unicodeBidi: "isolate",
        lineHeight: script === "ur" ? 1.9 : 1.4,
        ...style,
      }}
    >
      {unit.text}
    </span>
  );
};

/** A full line of mixed-language text. Wrap in an element that sets fontSize, color and textAlign. */
export const Rich: React.FC<{ text: string; mood?: Mood; style?: React.CSSProperties }> = ({ text, mood = "default", style }) => (
  <>
    {splitRuns(text).map((u, i) => (
      <RichUnit key={i} unit={u} mood={mood} style={style} />
    ))}
  </>
);
