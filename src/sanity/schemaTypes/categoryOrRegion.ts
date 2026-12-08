import { TagIcon } from "@sanity/icons/Tag";
import { defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { AutoSlugInput } from "../components/AutoSlugInput";
import { validateHindiUnicode, validateOptionalAsciiSlug } from "./validation";

export const categoryOrRegion = defineType({
  name: "categoryOrRegion",
  title: "Category / State",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({
      name: "name_hi",
      title: "Display Name",
      type: "string",
      validation: (rule) => rule.required().custom(validateHindiUnicode),
    }),
    defineField({
      name: "archive_title_hi",
      title: "Archive Page Title Override (Optional)",
      description: "Optional heading shown on the category/state archive page (defaults to Display Name + समाचार).",
      type: "string",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "kind",
      title: "Type",
      type: "string",
      initialValue: "category",
      options: {
        list: [
          { title: "Category (e.g. India, Sports, Politics)", value: "category" },
          { title: "State / Region (e.g. Uttarakhand, Delhi)", value: "region" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug_en",
      title: "URL Slug (Auto-generated)",
      type: "slug",
      components: { input: AutoSlugInput },
      options: {
        source: "name_hi",
        slugify: (input: string) => generateHinglishSlug(input),
      },
      validation: (rule) => rule.custom(validateOptionalAsciiSlug),
    }),
    defineField({
      name: "parent_id",
      title: "Parent Category (Optional — for subcategories only)",
      type: "reference",
      to: [{ type: "categoryOrRegion" }],
    }),
    defineField({
      name: "seo_description",
      title: "Archive Description (Optional)",
      type: "text",
      rows: 2,
      validation: (rule) => rule.max(160).custom(validateHindiUnicode),
    }),
    defineField({
      name: "display_order",
      title: "Display Order",
      type: "number",
      initialValue: 1,
      validation: (rule) => rule.integer().min(0),
    }),
  ],
  preview: {
    select: {
      title: "name_hi",
      subtitle: "slug_en.current",
      kind: "kind",
    },
    prepare({ title, subtitle, kind }) {
      return {
        title: title || "Untitled",
        subtitle: `${kind === "region" ? "State/Region" : "Category"} • /${subtitle ?? ""}`,
      };
    },
  },
});
