import type { ArticleBodyBlock } from "@/types/cms";

/**
 * Normalize Hindi text to Unicode Normalization Form C (NFC)
 * so decomposed matras/nukta sequences are stored and indexed canonically.
 */
export function normalizeHindiText(input: string | null | undefined): string {
  if (!input) return "";
  return input.normalize("NFC");
}

export interface LegacyFontCheckResult {
  isLegacy: boolean;
  detectedPatterns: string[];
  reason?: string;
}

const KRUTI_EXTENDED_CHARS_RE =
  /[\u00A1-\u00FF]/g; // Extended Latin glyphs common in Kruti Dev / Chanakya clipboard output

const KRUTI_SIGNATURE_TOKENS_RE =
  /\b(?:izns'k|mRrjk\[k\.M|fnYyh|Hkkjr|ljdkj|iqfyl|dk;ZØe|ea=h|foHkkx|fuca\/k|leL;k|fd;k|gSA|gSa|jgk|jgh|jgss|ugha)\b/g;

const KRUTI_SHORT_TOKENS_RE = /\b(?:ds|dh|esa|ij|ls|tks)\b/g;

const MID_WORD_KRUTI_PUNCT_RE =
  /[A-Za-z][\[\]\\~`][A-Za-z]/g;

const KRUTI_TRAILING_MODIFIER_RE =
  /\b[a-z]{2,}[A-Z](?:[a-z]{1,2})?\b/g;

/**
 * Detect legacy non-Unicode Hindi font encodings (Kruti Dev / Chanakya)
 * while allowing valid Unicode Devanagari and legitimate English/Hinglish text.
 */
export function detectLegacyHindiFont(input: string | null | undefined): LegacyFontCheckResult {
  if (!input || !input.trim()) {
    return { isLegacy: false, detectedPatterns: [] };
  }

  const text = input.trim();
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  // Strip URLs and email addresses before checking Kruti Dev heuristics (guard @ check to prevent ReDoS)
  const textWithoutUrls = text.includes("://") || text.includes("@")
    ? text
        .replace(/https?:\/\/[^\s<>"{}|\\^`]+/gi, " ")
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, " ")
    : text;

  // Extended Latin glyphs from Windows-1252 Kruti Dev / Chanakya copy-paste
  const extendedMatches = textWithoutUrls.match(KRUTI_EXTENDED_CHARS_RE) ?? [];
  const signatureMatches = textWithoutUrls.match(KRUTI_SIGNATURE_TOKENS_RE) ?? [];
  const shortTokenMatches = textWithoutUrls.match(KRUTI_SHORT_TOKENS_RE) ?? [];
  const midPunctMatches = textWithoutUrls.match(MID_WORD_KRUTI_PUNCT_RE) ?? [];

  const detected = new Set<string>([
    ...extendedMatches,
    ...signatureMatches,
    ...(shortTokenMatches.length >= 3 ? shortTokenMatches : []),
    ...midPunctMatches,
  ]);

  if (extendedMatches.length > 0 && !hasDevanagari) {
    return {
      isLegacy: true,
      detectedPatterns: Array.from(detected).slice(0, 5),
      reason:
        "गैर-यूनिकोड (Kruti Dev / Chanakya) अक्षर पाए गए हैं। कृपया मानक Unicode Devanagari में लिखें।",
    };
  }

  if (
    signatureMatches.length > 0 ||
    midPunctMatches.length > 0 ||
    (!hasDevanagari && shortTokenMatches.length >= 3)
  ) {
    return {
      isLegacy: true,
      detectedPatterns: Array.from(detected).slice(0, 5),
      reason:
        "Kruti Dev / Chanakya एन्कोडिंग पैटर्न मिला है। कृपया Unicode (UTF-8) हिंदी फ़ॉन्ट का उपयोग करें।",
    };
  }

  // Catch multi-token Kruti Dev ASCII sentences where multiple tokens end with uppercase glyph modifiers (e.g. "gS", "fnYyh", "Hkkjr")
  if (!hasDevanagari) {
    const tokens = text.split(/\s+/);
    let suspiciousCount = 0;
    const suspiciousTokens: string[] = [];
    for (const token of tokens) {
      if (KRUTI_TRAILING_MODIFIER_RE.test(token) && !/^(?:iPhone|iPad|ePaper|YouTube|LinkedIn|WhatsApp|WordPress|NextJS|GitHub|McDonald)$/i.test(token)) {
        suspiciousCount += 1;
        suspiciousTokens.push(token);
      }
      KRUTI_TRAILING_MODIFIER_RE.lastIndex = 0;
    }
    if (suspiciousCount >= 3) {
      return {
        isLegacy: true,
        detectedPatterns: suspiciousTokens.slice(0, 5),
        reason:
          "संभावित Kruti Dev / Chanakya टेक्स्ट मिला है। कृपया मानक Unicode हिंदी का उपयोग करें।",
      };
    }
  }

  return { isLegacy: false, detectedPatterns: [] };
}

const VOWELS: Record<string, string> = {
  अ: "a",
  आ: "aa",
  इ: "i",
  ई: "ee",
  उ: "u",
  ऊ: "oo",
  ऋ: "ri",
  ए: "e",
  ऐ: "ai",
  ओ: "o",
  औ: "au",
  अं: "am",
  अः: "ah",
  ऑ: "o",
  ऍ: "e",
};

const MATRAS: Record<string, string> = {
  "\u093E": "a", // ा
  "\u093F": "i", // ि
  "\u0940": "i", // ी
  "\u0941": "u", // ु
  "\u0942": "u", // ू
  "\u0943": "ri", // ृ
  "\u0945": "e", // ॅ
  "\u0946": "e", // ॆ
  "\u0947": "e", // े
  "\u0948": "ai", // ै
  "\u0949": "o", // ॉ
  "\u094A": "o", // ो (short)
  "\u094B": "o", // ो
  "\u094C": "au", // ौ
};

const CONSONANTS: Record<string, string> = {
  क: "k",
  ख: "kh",
  ग: "g",
  घ: "gh",
  ङ: "ng",
  च: "ch",
  छ: "chh",
  ज: "j",
  झ: "jh",
  ञ: "ny",
  ट: "t",
  ठ: "th",
  ड: "d",
  ढ: "dh",
  ण: "n",
  त: "t",
  थ: "th",
  द: "d",
  ध: "dh",
  न: "n",
  प: "p",
  फ: "ph",
  ब: "b",
  भ: "bh",
  म: "m",
  य: "y",
  र: "r",
  ल: "l",
  व: "v",
  श: "sh",
  ष: "sh",
  स: "s",
  ह: "h",
  ळ: "l",
  क़: "q",
  ख़: "kh",
  ग़: "gh",
  ज़: "z",
  ड़: "d",
  ढ़: "dh",
  फ़: "f",
  य़: "y",
};

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
};

const HALANT = "\u094D";
const ANUSVARA = "\u0902";
const CHANDRABINDU = "\u0901";
const VISARGA = "\u0903";
const NUKTA = "\u093C";

const WORD_OVERRIDES: Record<string, string> = {
  दिल्ली: "delhi",
  उत्तराखंड: "uttarakhand",
  देहरादून: "dehradun",
  लखनऊ: "lucknow",
  जयपुर: "jaipur",
  पटना: "patna",
  भोपाल: "bhopal",
  मुंबई: "mumbai",
  भारत: "bharat",
  ताज़ा: "taza",
  ख़बर: "khabar",
  खबर: "khabar",
  ख़बरें: "khabrein",
  खबरें: "khabrein",
  अलर्ट: "alert",
  मौसम: "mausam",
  योजना: "yojana",
  बजट: "budget",
  क्रिकेट: "cricket",
  चुनाव: "chunav",
};

function transliterateWord(word: string): string {
  const clean = normalizeHindiText(word);
  if (WORD_OVERRIDES[clean]) {
    return WORD_OVERRIDES[clean];
  }

  let out = "";
  const chars = Array.from(clean);

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (DEVANAGARI_DIGITS[ch]) {
      out += DEVANAGARI_DIGITS[ch];
      continue;
    }

    // Handle nukta-combined consonant
    const twoChar = next === NUKTA ? ch + next : ch;
    const isNuktaCombo = next === NUKTA && Boolean(CONSONANTS[twoChar]);
    const idxAfterConsonant = isNuktaCombo ? i + 2 : i + 1;
    const afterChar = chars[idxAfterConsonant];

    if (CONSONANTS[twoChar] || CONSONANTS[ch]) {
      // Special conjuncts: क्ष, त्र, ज्ञ, श्र
      if (
        ch === "क" &&
        chars[i + 1] === HALANT &&
        chars[i + 2] === "ष"
      ) {
        out += "ksh";
        i += 2;
        if (chars[i + 1] && !MATRAS[chars[i + 1]] && chars[i + 1] !== HALANT && chars[i + 1] !== ANUSVARA) {
          out += "a";
        }
        continue;
      }
      if (ch === "त" && chars[i + 1] === HALANT && chars[i + 2] === "र") {
        out += "tr";
        i += 2;
        if (chars[i + 1] && !MATRAS[chars[i + 1]] && chars[i + 1] !== HALANT) {
          out += "a";
        }
        continue;
      }
      if (ch === "ज" && chars[i + 1] === HALANT && chars[i + 2] === "ञ") {
        out += "gya";
        i += 2;
        continue;
      }
      if (ch === "श" && chars[i + 1] === HALANT && chars[i + 2] === "र") {
        out += "shr";
        i += 2;
        if (chars[i + 1] && !MATRAS[chars[i + 1]] && chars[i + 1] !== HALANT) {
          out += "a";
        }
        continue;
      }

      const base = CONSONANTS[twoChar] ?? CONSONANTS[ch];
      out += base;
      if (isNuktaCombo) i += 1;

      if (afterChar === HALANT) {
        i += 1; // suppress inherent vowel
      } else if (afterChar && MATRAS[afterChar]) {
        out += MATRAS[afterChar];
        i += 1;
      } else if (afterChar === ANUSVARA || afterChar === CHANDRABINDU) {
        out += "an";
        i += 1;
      } else if (afterChar && (CONSONANTS[afterChar] || afterChar === VISARGA)) {
        // Add schwa between non-final consonants
        if (idxAfterConsonant < chars.length) {
          out += "a";
        }
      }
      continue;
    }

    if (VOWELS[ch]) {
      out += VOWELS[ch];
      continue;
    }

    if (MATRAS[ch]) {
      out += MATRAS[ch];
      continue;
    }

    if (ch === ANUSVARA || ch === CHANDRABINDU) {
      out += "n";
      continue;
    }

    if (ch === VISARGA) {
      out += "h";
      continue;
    }

    if (ch === HALANT || ch === NUKTA) {
      continue;
    }

    // Pass through ASCII letters/digits
    if (/[a-zA-Z0-9]/.test(ch)) {
      out += ch.toLowerCase();
    }
  }

  return out;
}

/**
 * Transliterate Hindi/Devanagari + English headlines into clean lowercase ASCII slugs
 * matching ^[a-z0-9-]+$ and enforcing uniqueness if existingSlugs is provided.
 */
export function generateHinglishSlug(
  input: string,
  existingSlugs?: Set<string> | string[]
): string {
  const normalized = normalizeHindiText(input);
  const tokens = normalized
    .replace(/[।|.,:;!?'"()[\]{}/\\—–_]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const transliterated = tokens
    .map(transliterateWord)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");

  const words = transliterated.split("-").filter(Boolean);
  const baseSlug =
    words.slice(0, 5).join("-").slice(0, 60).replace(/-+$/g, "") || "khabar";

  if (!existingSlugs) {
    return baseSlug;
  }

  const taken =
    existingSlugs instanceof Set ? existingSlugs : new Set(existingSlugs);
  if (!taken.has(baseSlug)) {
    return baseSlug;
  }

  let counter = 2;
  while (taken.has(`${baseSlug}-${counter}`)) {
    counter += 1;
  }
  return `${baseSlug}-${counter}`;
}

/**
 * Outputs exact IST timestamp in Hindi format:
 * e.g. "बुधवार, 2 दिसंबर 2026, 1:15 PM IST"
 */
export function formatExactIST(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const datePart = new Intl.DateTimeFormat("hi-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  const timePart = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  return `${datePart}, ${timePart} IST`;
}

/**
 * Outputs date-only IST string for utility bar & fallback dates.
 */
export function formatISTDateOnly(isoDate: string | Date): string {
  const date = typeof isoDate === "string" ? new Date(isoDate) : isoDate;
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("hi-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Outputs relative Hindi duration WITHOUT "IST" suffix:
 * e.g. "15 मिनट पहले" or "2 घंटे पहले"
 */
export function formatRelativeHindi(
  isoDate: string,
  nowDate: Date = new Date()
): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Math.max(0, nowDate.getTime() - date.getTime());
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) {
    return "अभी";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} मिनट पहले`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} घंटे पहले`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays} दिन पहले`;
  }

  return formatISTDateOnly(date);
}

/**
 * Formats an ISO timestamp strictly in W3C +05:30 IST format for XML sitemaps and JSON-LD.
 */
export function toISTIsoString(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .formatToParts(date)
    .reduce<Record<string, string>>((acc, part) => {
      if (part.type !== "literal") {
        acc[part.type] = part.value;
      }
      return acc;
    }, {});

  const hour = parts.hour === "24" ? "00" : parts.hour;
  return `${parts.year}-${parts.month}-${parts.day}T${hour}:${parts.minute}:${parts.second}+05:30`;
}

/**
 * Extract plain text from PortableText blocks for reading-time & search matching.
 */
export function extractPlainTextFromBlocks(
  blocks: ArticleBodyBlock[] | undefined
): string {
  if (!Array.isArray(blocks)) return "";
  return blocks
    .map((block) => {
      if (block && block._type === "block" && Array.isArray(block.children)) {
        return block.children
          .map((span) => (span && typeof span.text === "string" ? span.text : ""))
          .join("");
      }
      return "";
    })
    .join(" ")
    .trim();
}

/**
 * Estimates Hindi reading time in minutes (avg ~175 wpm).
 */
export function estimateReadingTimeHi(blocks: ArticleBodyBlock[] | undefined): number {
  const text = extractPlainTextFromBlocks(blocks);
  if (!text) return 2;
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 175));
}
