import { detectLegacyHindiFont, normalizeHindiText } from "@/lib/hindi";
import {
  isValidHttpOrRelativeUrl,
  isValidSocialEmbedUrl,
  RESERVED_TOP_LEVEL_SLUGS,
} from "@/lib/urls";

export function validateHindiUnicode(value: string | undefined): true | string {
  if (!value) return true;
  const check = detectLegacyHindiFont(value);
  if (check.isLegacy) {
    return (
      check.reason ||
      "Legacy non-Unicode font (Kruti Dev / Chanakya) detected. Please use standard Unicode Hindi text."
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

export function validateSafeExternalUrl(value: string | undefined): true | string {
  if (!value?.trim()) return true;
  if (!isValidHttpOrRelativeUrl(value)) {
    return "Please enter a valid http(s):// URL or internal /path.";
  }
  return true;
}

export function validateSocialEmbed(
  platform: string | undefined,
  url: string | undefined
): true | string {
  if (!url?.trim()) {
    return "Please enter the YouTube, X, or Instagram URL.";
  }
  if (!isValidSocialEmbedUrl(platform, url)) {
    return "URL does not match the selected platform (YouTube, X/Twitter, or Instagram).";
  }
  return true;
}

export function validatePageSlug(value: { current?: string } | undefined): true | string {
  const basic = validateAsciiSlug(value);
  if (basic !== true) return basic;
  const slug = value!.current!.trim().toLowerCase();
  const BUILTIN_CMS_PAGE_SLUGS = new Set([
    "about",
    "contact",
    "editorial-policy",
    "corrections-policy",
    "grievance-officer",
    "privacy-policy",
    "terms",
    "disclaimer",
  ]);
  if (RESERVED_TOP_LEVEL_SLUGS.has(slug) && !BUILTIN_CMS_PAGE_SLUGS.has(slug)) {
    return `"/${slug}" is reserved by the website system. Choose another URL slug.`;
  }
  return true;
}
