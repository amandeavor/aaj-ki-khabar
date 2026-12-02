import { defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { validateAsciiSlug, validateHindiUnicode } from "./validation";

export const author = defineType({
  name: "author",
  title: "Author / Journalist",
  type: "document",
  fields: [
    defineField({
      name: "name_hi",
      title: "Name (Hindi)",
      type: "string",
      validation: (rule) => rule.required().custom(validateHindiUnicode),
    }),
    defineField({
      name: "name_en",
      title: "Name (English)",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Profile Slug",
      type: "slug",
      options: {
        source: "name_en",
        slugify: (input: string) => generateHinglishSlug(input),
      },
      validation: (rule) => rule.required().custom(validateAsciiSlug),
    }),
    defineField({
      name: "avatar_image",
      title: "Avatar Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "avatar_url",
      title: "External Avatar URL (Fallback)",
      type: "url",
    }),
    defineField({
      name: "designation_hi",
      title: "Designation (Hindi)",
      type: "string",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "bio_hi",
      title: "Biography (Hindi E-E-A-T)",
      type: "text",
      rows: 4,
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "email",
      title: "Editorial Email",
      type: "string",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "social_links",
      title: "Social Links",
      type: "object",
      fields: [
        defineField({ name: "x", title: "X (Twitter) URL", type: "url" }),
        defineField({ name: "linkedin", title: "LinkedIn URL", type: "url" }),
        defineField({ name: "facebook", title: "Facebook URL", type: "url" }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "name_hi",
      subtitle: "designation_hi",
      media: "avatar_image",
    },
  },
});
