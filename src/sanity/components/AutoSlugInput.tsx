"use client";

import { useEffect, useRef } from "react";
import { set, type SlugInputProps, useFormValue } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";

/**
 * WordPress-style automatic permalink input for Sanity Studio.
 * Automatically generates a clean ASCII Hinglish URL slug while the editor
 * types the Hindi headline, so non-technical editors never have to click
 * "Generate" or understand what a slug is.
 */
export function AutoSlugInput(props: SlugInputProps) {
  const { onChange, readOnly, schemaType, value } = props;
  const sourceOption = schemaType.options?.source;
  const sourceField = typeof sourceOption === "string" ? sourceOption : "title_hi";
  const sourceValue = useFormValue([sourceField]);
  const currentSlug = value?.current?.trim() ?? "";
  const lastAutoSlugRef = useRef<string>(currentSlug);

  useEffect(() => {
    if (readOnly) return;
    if (typeof sourceValue !== "string" || !sourceValue.trim()) return;

    const shouldAutoUpdate =
      !currentSlug || currentSlug === lastAutoSlugRef.current;

    if (!shouldAutoUpdate) return;

    const timer = window.setTimeout(() => {
      const nextSlug = generateHinglishSlug(sourceValue);
      if (nextSlug && nextSlug !== currentSlug) {
        lastAutoSlugRef.current = nextSlug;
        onChange(set({ _type: "slug", current: nextSlug }));
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [currentSlug, onChange, readOnly, sourceValue]);

  return props.renderDefault(props);
}
