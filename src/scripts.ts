export type Script = "bn" | "lat" | "ar" | "fa" | "ur" | "dev";

export type Unit = { text: string; script: Script | "neutral" };

// Letters used only in Urdu / only in Persian (not in Arabic).
const URDU_ONLY = /[ٹڈڑںھہےۓ]/;
const PERSIAN_ONLY = /[پچژگیکۀ]/;

function charScript(cp: number): Script | "arabicish" | "neutral" {
  if (cp >= 0x0980 && cp <= 0x09ff) return "bn";
  if (cp >= 0x0900 && cp <= 0x097f && cp !== 0x0964 && cp !== 0x0965) return "dev";
  if (
    (cp >= 0x0600 && cp <= 0x06ff) ||
    (cp >= 0x0750 && cp <= 0x077f) ||
    (cp >= 0x08a0 && cp <= 0x08ff) ||
    (cp >= 0xfb50 && cp <= 0xfdff) ||
    (cp >= 0xfe70 && cp <= 0xfeff)
  ) {
    // Arabic-script punctuation and digits are neutral so they stay with the run around them
    if (cp === 0x060c || cp === 0x061b || cp === 0x061f || (cp >= 0x0660 && cp <= 0x0669) || (cp >= 0x06f0 && cp <= 0x06f9)) return "neutral";
    return "arabicish";
  }
  if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a) || (cp >= 0xc0 && cp <= 0x24f)) return "lat";
  return "neutral"; // spaces, digits, punctuation, danda, joiners
}

type Raw = { text: string; script: Script | "arabicish" | "neutral" };

/**
 * Split text into runs by script. Neutral characters (spaces, punctuation, digits) go where they read best:
 * closing punctuation stays with the word before it, an opening quote or bracket goes with the word after it,
 * and the spaces/dashes between two different scripts stay outside both (so they never end up inside a right-to-left run).
 * Arabic-script runs become ar / fa / ur.
 */
export function splitRuns(text: string): Unit[] {
  const raw: Raw[] = [];
  let buf = "";
  for (const ch of text) {
    const s = charScript(ch.codePointAt(0)!);
    if (s === "neutral") {
      buf += ch;
      continue;
    }
    const prev = raw[raw.length - 1];
    if (prev && prev.script === s) {
      prev.text += buf + ch;
      buf = "";
      continue;
    }
    let tail = buf;
    if (prev && buf) {
      const ws = buf.search(/\s/);
      const head = ws < 0 ? buf : buf.slice(0, ws); // closing punctuation touching the previous word
      const rest = ws < 0 ? "" : buf.slice(ws);
      prev.text += head;
      const lastWs = Math.max(rest.lastIndexOf(" "), rest.lastIndexOf("\n"), rest.lastIndexOf("\t"));
      const mid = rest.slice(0, lastWs + 1); // spaces and separators between the two words
      tail = rest.slice(lastWs + 1); // opening quote / bracket touching the next word
      if (mid) raw.push({ text: mid, script: "neutral" });
    }
    raw.push({ text: tail + ch, script: s });
    buf = "";
  }
  if (buf) {
    const prev = raw[raw.length - 1];
    if (prev) prev.text += buf;
    else raw.push({ text: buf, script: "neutral" });
  }
  return raw.map((r) => {
    if (r.script !== "arabicish") return r as Unit;
    const script: Script = URDU_ONLY.test(r.text) ? "ur" : PERSIAN_ONLY.test(r.text) ? "fa" : "ar";
    return { text: r.text, script };
  });
}

/**
 * Units for per-word animation: each Latin/Bengali/Devanagari word is its own unit, but a whole Arabic-script
 * phrase stays ONE unit (so its right-to-left word order is never broken).
 */
export function splitUnits(text: string): Unit[] {
  const out: Unit[] = [];
  for (const run of splitRuns(text)) {
    if (run.script === "ar" || run.script === "fa" || run.script === "ur") {
      out.push({ text: run.text.trim() || run.text, script: run.script });
      continue;
    }
    if (run.script === "neutral") {
      if (run.text.trim()) out.push({ text: run.text.trim(), script: "neutral" });
      continue;
    }
    for (const w of run.text.split(/\s+/)) if (w) out.push({ text: w, script: run.script });
  }
  return out;
}

