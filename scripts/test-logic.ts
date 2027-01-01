import assert from "node:assert/strict";
import {
  detectLegacyHindiFont,
  estimateReadingTimeHi,
  extractPlainTextFromBlocks,
  formatExactIST,
  formatRelativeHindi,
  generateHinglishSlug,
  normalizeHindiText,
  toISTIsoString,
} from "../src/lib/hindi.ts";
import {
  buildNavHref,
  getArticleCanonicalUrl,
  isValidHttpOrRelativeUrl,
  isValidSocialEmbedUrl,
  normalizeUrlPath,
} from "../src/lib/urls.ts";
import {
  constantTimeMatch,
  createRateLimiter,
} from "../src/lib/security/rateLimit.ts";

// 1. Kruti Dev detection: true positives & no false positives on real editorial text
assert.equal(detectLegacyHindiFont("mRrjk[k.M esa Hkkjh ckfj'k dk vyVZ").isLegacy, true);
assert.equal(detectLegacyHindiFont("It's India's biggest budget update in 2027").isLegacy, false);
assert.equal(detectLegacyHindiFont("https://www.tazasamacharlive.com/category/india पर जाएं।").isLegacy, false);
assert.equal(detectLegacyHindiFont("PM ने कहा 'India/Bharat' एक ही है").isLegacy, false);
assert.equal(detectLegacyHindiFont("Download the ds and ls utilities from GitHub").isLegacy, false);
assert.equal(detectLegacyHindiFont("Contact desk@tazasamacharlive.com for updates").isLegacy, false);

// ReDoS guard on 100KB input
const t0 = performance.now();
detectLegacyHindiFont("a".repeat(50_000) + " izns'k " + "b".repeat(50_000));
assert.ok(performance.now() - t0 < 100, "detectLegacyHindiFont must stay linear on 100KB input");

// 2. Slug generation & Hindi normalization
assert.equal(normalizeHindiText("ताज़ा".normalize("NFD")), "ताज़ा".normalize("NFC"));
for (const raw of ["", "🔥🔥", "<script>alert(1)</script>", "../../../etc/passwd", "दिल्ली में भारी बारिश!", "अ".repeat(5000)]) {
  const slug = generateHinglishSlug(raw);
  assert.match(slug, /^[a-z0-9-]+$/);
  assert.ok(slug.length >= 1 && slug.length <= 60);
}

// 3. Date & IST timezone helpers
assert.equal(toISTIsoString("2026-12-31T18:30:00Z"), "2027-01-01T00:00:00+05:30");
assert.equal(toISTIsoString("2028-02-29T18:30:00Z"), "2028-03-01T00:00:00+05:30");
assert.equal(formatExactIST("invalid"), "");
assert.equal(formatRelativeHindi(new Date(Date.now() + 60_000).toISOString()), "अभी");

// 4. Malformed Portable Text blocks
assert.equal(extractPlainTextFromBlocks([{ _type: "block" } as never]), "");
assert.equal(extractPlainTextFromBlocks(undefined), "");
assert.ok(estimateReadingTimeHi([]) >= 1);

// 5. URL & embed security invariants
for (const bad of ["javascript:alert(1)", "data:text/html,hi", "//evil.com", "/\\evil.com", "/\tevil.com", ""]) {
  assert.equal(isValidHttpOrRelativeUrl(bad), false, `Should reject ${JSON.stringify(bad)}`);
}
assert.equal(isValidHttpOrRelativeUrl("/category/india"), true);
assert.equal(isValidHttpOrRelativeUrl("https://www.tazasamacharlive.com/"), true);

assert.equal(isValidSocialEmbedUrl("youtube", "https://youtube.com/watch?v=abc"), true);
assert.equal(isValidSocialEmbedUrl("youtube", "http://youtube.com/watch?v=abc"), false);
assert.equal(isValidSocialEmbedUrl("youtube", "https://youtube.com@evil.com/watch?v=abc"), false);
assert.equal(isValidSocialEmbedUrl("custom", "https://evil.com/x"), false);

assert.equal(normalizeUrlPath("/india/../../studio"), "/studio");
assert.equal(normalizeUrlPath("/india//story?utm_source=fb#top"), "/india/story");
assert.equal(normalizeUrlPath("//evil.com/foo"), "/evil.com/foo");

assert.equal(
  getArticleCanonicalUrl(
    { slug_en: "s", section_slug: "india", category: { slug_en: "india" } as never, canonical_url: "javascript:alert(1)" },
    "https://www.tazasamacharlive.com"
  ),
  "https://www.tazasamacharlive.com/india/s"
);
assert.equal(buildNavHref({ target_type: "external", external_url: "javascript:alert(1)" }), "#");

// 6. Rate limiter & constant-time compare
const rl = createRateLimiter({ windowMs: 1000, maxRequests: 2, maxKeys: 5 });
assert.equal(rl("1.2.3.4"), false);
assert.equal(rl("1.2.3.4"), false);
assert.equal(rl("1.2.3.4"), true);
assert.equal(constantTimeMatch("", ""), false);
assert.equal(constantTimeMatch("ताज़ा-secret", "ताज़ा-secret"), true);
assert.equal(constantTimeMatch("a", "ab"), false);

console.log("All logic & security regression tests passed.");
