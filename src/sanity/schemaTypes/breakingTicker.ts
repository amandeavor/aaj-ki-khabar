import { defineField, defineType } from "sanity";
import { validateHindiUnicode } from "./validation";

export const breakingTicker = defineType({
  name: "breakingTicker",
  title: "Breaking News Ticker",
  type: "document",
  fields: [
    defineField({
      name: "text_hi",
      title: "Breaking Headline (Hindi)",
      type: "string",
      validation: (rule) => rule.required().max(120).custom(validateHindiUnicode),
    }),
    defineField({
      name: "is_breaking",
      title: "Active Breaking Flag",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "linked_article_id",
      title: "Linked Article (Optional)",
      type: "reference",
      to: [{ type: "article" }],
    }),
    defineField({
      name: "expires_at",
      title: "Expires At (IST / ISO-8601)",
      type: "datetime",
      description: "Ticker automatically collapses after this timestamp to prevent stale strips.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "priority",
      title: "Priority Order",
      type: "number",
      initialValue: 1,
      validation: (rule) => rule.integer().min(1),
    }),
  ],
  preview: {
    select: {
      title: "text_hi",
      active: "is_breaking",
      expiresAt: "expires_at",
    },
    prepare({ title, active, expiresAt }) {
      return {
        title: title || "Breaking Ticker",
        subtitle: `${active ? "Active" : "Inactive"} • Expires: ${expiresAt ?? "N/A"}`,
      };
    },
  },
});
