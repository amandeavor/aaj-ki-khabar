import { BoltIcon } from "@sanity/icons/Bolt";
import { defineField, defineType } from "sanity";
import { validateHindiUnicode } from "./validation";

export const breakingTicker = defineType({
  name: "breakingTicker",
  title: "Breaking News Ticker",
  type: "document",
  icon: BoltIcon,
  fields: [
    defineField({
      name: "text_hi",
      title: "Breaking Headline",
      description: "Short headline shown in the breaking news strip at the top of the website.",
      type: "string",
      validation: (rule) =>
        rule
          .required()
          .error("Please enter the breaking news headline.")
          .max(120)
          .custom(validateHindiUnicode),
    }),
    defineField({
      name: "is_breaking",
      title: "Active (Show on Website)",
      description: "Turn off to hide the breaking strip immediately.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "linked_article_id",
      title: "Link to Full Post (Optional)",
      description: "Optional post to open when readers click the breaking bar.",
      type: "reference",
      to: [{ type: "article" }],
    }),
    defineField({
      name: "expires_at",
      title: "Auto-Hide At (Optional — defaults to 24h)",
      type: "datetime",
      description: "Breaking strip automatically hides after this time. Leave empty to keep active.",
      initialValue: () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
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
      const expLabel = expiresAt
        ? new Date(expiresAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
        : "Always on";
      return {
        title: title || "Breaking News",
        subtitle: `${active ? "Active" : "Off"} • ${expLabel}`,
      };
    },
  },
});
