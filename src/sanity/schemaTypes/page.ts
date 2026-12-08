import { DocumentIcon } from "@sanity/icons/Document";
import { defineArrayMember, defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { AutoSlugInput } from "../components/AutoSlugInput";
import {
  validateHindiUnicode,
  validatePageSlug,
  validateSafeExternalUrl,
} from "./validation";

export const page = defineType({
  name: "page",
  title: "Page (Info & Policy)",
  type: "document",
  icon: DocumentIcon,
  groups: [
    { name: "content", title: "Page Content", default: true },
    { name: "seo", title: "URL & SEO" },
  ],
  initialValue: () => ({
    status: "published",
  }),
  fields: [
    defineField({
      name: "title_hi",
      title: "Page Title",
      description: "Main heading displayed at the top of this page.",
      type: "string",
      group: "content",
      validation: (rule) =>
        rule
          .required()
          .error("Please enter a page title.")
          .custom(validateHindiUnicode),
    }),
    defineField({
      name: "subtitle_hi",
      title: "Subtitle / Short Summary (Optional)",
      type: "string",
      group: "content",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "body",
      title: "Page Content",
      description: "Write or update the full page content. Supports headings, lists, quotes, and links.",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading 2", value: "h2" },
            { title: "Heading 3", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                type: "object",
                title: "Link",
                fields: [
                  defineField({
                    name: "href",
                    type: "string",
                    title: "URL or Path (https://... or /contact)",
                    validation: (rule) => rule.custom(validateSafeExternalUrl),
                  }),
                ],
              }),
            ],
          },
        }),
      ],
      validation: (rule) =>
        rule.required().min(1).error("Please add content for this page."),
    }),
    defineField({
      name: "last_updated_label",
      title: "Displayed Last-Updated Label (Optional)",
      description: "e.g. 7 दिसंबर 2026. Auto-formatted from update time if left empty.",
      type: "string",
      group: "content",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "slug_en",
      title: "Page URL Slug",
      description:
        "Built-in pages use: about, contact, editorial-policy, corrections-policy, grievance-officer, privacy-policy, terms. Custom pages resolve at /<slug>.",
      type: "slug",
      group: "seo",
      components: { input: AutoSlugInput },
      options: {
        source: "title_hi",
        slugify: (input: string) => generateHinglishSlug(input),
        isUnique: async (slug, context) => {
          const { document, getClient } = context;
          if (!document || !slug) return true;
          const client = getClient({ apiVersion: "2026-02-01" });
          const cleanId = document._id.replace(/^drafts\./, "");
          const count = await client.fetch<number>(
            `count(*[_type == "page" && slug_en.current == $slug && !(_id in [$draftId, $pubId])])`,
            { slug, draftId: `drafts.${cleanId}`, pubId: cleanId }
          );
          if (count > 0) return false;
          // Also ensure no category uses the same top-level slug if custom
          const catCount = await client.fetch<number>(
            `count(*[_type == "categoryOrRegion" && kind == "category" && slug_en.current == $slug])`,
            { slug }
          );
          return catCount === 0;
        },
      },
      validation: (rule) => rule.custom(validatePageSlug),
    }),
    defineField({
      name: "status",
      title: "Page Status",
      type: "string",
      group: "seo",
      initialValue: "published",
      options: {
        list: [
          { title: "Published", value: "published" },
          { title: "Draft (Hidden)", value: "draft" },
          { title: "Archived (Hidden)", value: "archived" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "seo_title",
      title: "SEO Title (Optional, max 60 chars)",
      type: "string",
      group: "seo",
      validation: (rule) => rule.max(60).custom(validateHindiUnicode),
    }),
    defineField({
      name: "seo_description",
      title: "SEO Description (Optional, max 160 chars)",
      type: "text",
      rows: 2,
      group: "seo",
      validation: (rule) => rule.max(160).custom(validateHindiUnicode),
    }),
  ],
  preview: {
    select: {
      title: "title_hi",
      slug: "slug_en.current",
      status: "status",
    },
    prepare({ title, slug, status }) {
      const badge = status === "published" ? "Published" : status === "archived" ? "Archived" : "Draft";
      return {
        title: title || "Untitled Page",
        subtitle: `/${slug || ""} • ${badge}`,
      };
    },
  },
});
