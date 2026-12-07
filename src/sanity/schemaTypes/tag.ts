import { defineField, defineType } from "sanity";

/**
 * Legacy hidden tag type preserved solely so existing Sanity drafts containing
 * `tags` references do not trigger "Unknown field found" warnings in Studio.
 */
export const tag = defineType({
  name: "tag",
  title: "Tag (Legacy)",
  type: "document",
  fields: [
    defineField({
      name: "name_hi",
      title: "Tag Name",
      type: "string",
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
    }),
  ],
});
