import { defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { validateAsciiSlug, validateHindiUnicode } from "./validation";

export const categoryOrRegion = defineType({
  name: "categoryOrRegion",
  title: "Category / Region",
  type: "document",
  fields: [
    defineField({
      name: "name_hi",
      title: "Name (Hindi)",
      type: "string",
      validation: (rule) => rule.required().custom(validateHindiUnicode),
    }),
    defineField({
      name: "slug_en",
      title: "ASCII Slug",
      type: "slug",
      options: {
        source: "name_hi",
        slugify: (input: string) => generateHinglishSlug(input),
      },
      validation: (rule) => rule.required().custom(validateAsciiSlug),
    }),
    defineField({
      name: "kind",
      title: "Taxonomy Type",
      type: "string",
      initialValue: "category",
      options: {
        list: [
          { title: "Category (श्रेणी)", value: "category" },
          { title: "Region / State (राज्य/शहर)", value: "region" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "parent_id",
      title: "Parent Category / Region",
      type: "reference",
      to: [{ type: "categoryOrRegion" }],
    }),
    defineField({
      name: "seo_description",
      title: "SEO Description",
      type: "text",
      rows: 3,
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
        subtitle: `${kind === "region" ? "राज्य/शहर" : "श्रेणी"} • /${subtitle ?? ""}`,
      };
    },
  },
});
