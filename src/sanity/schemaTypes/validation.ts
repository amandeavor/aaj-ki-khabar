import { detectLegacyHindiFont, normalizeHindiText } from "@/lib/hindi";

export function validateHindiUnicode(value: string | undefined): true | string {
  if (!value) return true;
  const check = detectLegacyHindiFont(value);
  if (check.isLegacy) {
    return (
      check.reason ||
      "Legacy non-Unicode font (Kruti Dev / Chanakya) detected. Please use standard Unicode text."
    );
  }
  if (value !== normalizeHindiText(value)) {
    return true;
  }
  return true;
}

export function validateAsciiSlug(value: { current?: string } | undefined): true | string {
  const slug = value?.current?.trim();
  if (!slug) {
    return "URL slug cannot be empty. Click Generate.";
  }
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return "URL slug must contain only lowercase letters (a-z), numbers (0-9), and hyphens (-).";
  }
  return true;
}

export function validateOptionalAsciiSlug(
  value: { current?: string } | undefined
): true | string {
  const slug = value?.current?.trim();
  if (!slug) {
    return true;
  }
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return "URL slug must contain only lowercase letters (a-z), numbers (0-9), and hyphens (-).";
  }
  return true;
}
