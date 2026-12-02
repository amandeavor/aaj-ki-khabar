import { defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { validateAsciiSlug, validateHindiUnicode } from "./validation";

export const tag = defineType({
  name: "tag",
  title: "Topic Tag",
  type: "document",
  fields: [
    defineField({
      name: "name_hi",
      title: "Tag Name (Hindi)",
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
  ],
  preview: {
    select: {
      title: "name_hi",
      subtitle: "slug_en.current",
    },
  },
});
