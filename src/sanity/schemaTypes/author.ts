import { UserIcon } from "@sanity/icons/User";
import { defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { AutoSlugInput } from "../components/AutoSlugInput";
import { validateHindiUnicode, validateOptionalAsciiSlug } from "./validation";

export const author = defineType({
  name: "author",
  title: "Author / Journalist",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({
      name: "name_hi",
      title: "Display Name",
      type: "string",
      validation: (rule) => rule.required().custom(validateHindiUnicode),
    }),
    defineField({
      name: "name_en",
      title: "English Name (Optional)",
      type: "string",
    }),
    defineField({
      name: "slug",
      title: "Profile Slug (Auto-generated)",
      type: "slug",
      components: { input: AutoSlugInput },
      options: {
        source: "name_hi",
        slugify: (input: string) => generateHinglishSlug(input),
      },
      validation: (rule) => rule.custom(validateOptionalAsciiSlug),
    }),
    defineField({
      name: "avatar_image",
      title: "Profile Photo (Optional)",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "designation_hi",
      title: "Role / Title",
      type: "string",
      initialValue: "Correspondent",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "bio_hi",
      title: "Short Bio (Optional)",
      type: "text",
      rows: 3,
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "email",
      title: "Email (Optional)",
      type: "string",
    }),
    defineField({
      name: "avatar_url",
      title: "External Avatar URL (Optional)",
      type: "url",
    }),
    defineField({
      name: "social_links",
      title: "Social Media Links (Optional)",
      type: "object",
      options: { collapsible: true, collapsed: true },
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
