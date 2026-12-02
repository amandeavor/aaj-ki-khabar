import { detectLegacyHindiFont, normalizeHindiText } from "@/lib/hindi";

export function validateHindiUnicode(value: string | undefined): true | string {
  if (!value) return true;
  const check = detectLegacyHindiFont(value);
  if (check.isLegacy) {
    return (
      check.reason ||
      "Legacy non-Unicode font (Kruti Dev / Chanakya) detected. Please use standard Unicode Hindi."
    );
  }
  if (value !== normalizeHindiText(value)) {
    // Allow saving but warn editors or auto-normalize on webhook/ingestion
    return true;
  }
  return true;
}

export function validateAsciiSlug(value: { current?: string } | undefined): true | string {
  const slug = value?.current?.trim();
  if (!slug) {
    return "ASCII Hinglish slug is required.";
  }
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return "Slug must contain only lowercase ASCII letters, numbers, and hyphens (^[a-z0-9-]+$).";
  }
  return true;
}
