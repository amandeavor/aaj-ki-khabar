import { defineArrayMember, defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { validateAsciiSlug, validateHindiUnicode } from "./validation";

export const article = defineType({
  name: "article",
  title: "News Article",
  type: "document",
  groups: [
    { name: "editorial", title: "Editorial Content", default: true },
    { name: "taxonomy", title: "Taxonomy & Attribution" },
    { name: "publishing", title: "Publishing & Flags" },
    { name: "seo", title: "SEO & Google News" },
  ],
  fields: [
    defineField({
      name: "title_hi",
      title: "Headline (Hindi, max 110 chars)",
      type: "string",
      group: "editorial",
      validation: (rule) => rule.required().max(110).custom(validateHindiUnicode),
    }),
    defineField({
      name: "summary_hi",
      title: "Summary / Deck (Hindi, max 200 chars)",
      type: "text",
      rows: 3,
      group: "editorial",
      validation: (rule) => rule.required().max(200).custom(validateHindiUnicode),
    }),
    defineField({
      name: "highlights_hi",
      title: "Key Highlights (प्रमुख बिंदु, 3–4 bullets)",
      type: "array",
      group: "editorial",
      of: [
        defineArrayMember({
          type: "string",
          validation: (rule) => rule.required().custom(validateHindiUnicode),
        }),
      ],
      validation: (rule) => rule.min(2).max(4),
    }),
    defineField({
      name: "slug_en",
      title: "ASCII Hinglish Slug (Immutable post-publish)",
      type: "slug",
      group: "editorial",
      options: {
        source: "title_hi",
        slugify: (input: string) => generateHinglishSlug(input),
      },
      readOnly: ({ document }) => document?.status === "published",
      validation: (rule) => rule.required().custom(validateAsciiSlug),
    }),
    defineField({
      name: "featured_image",
      title: "Featured Media (16:9, min 1200px wide)",
      type: "object",
      group: "editorial",
      fields: [
        defineField({
          name: "image",
          title: "Upload Image",
          type: "image",
          options: { hotspot: true },
        }),
        defineField({
          name: "asset_url",
          title: "External CDN Image URL (Optional)",
          type: "url",
        }),
        defineField({
          name: "alt_text_hi",
          title: "Alt Text (Hindi, required)",
          type: "string",
          validation: (rule) => rule.required().custom(validateHindiUnicode),
        }),
        defineField({
          name: "caption_hi",
          title: "Caption (Hindi)",
          type: "string",
          validation: (rule) => rule.required().custom(validateHindiUnicode),
        }),
        defineField({
          name: "credit",
          title: "Photo Credit",
          type: "string",
          validation: (rule) => rule.required(),
        }),
      ],
    }),
    defineField({
      name: "body",
      title: "Article Body (Portable Text)",
      type: "array",
      group: "editorial",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "H2", value: "h2" },
            { title: "H3", value: "h3" },
            { title: "Pull Quote", value: "blockquote" },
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
                title: "External Link",
                fields: [
                  defineField({ name: "href", type: "url", title: "URL" }),
                ],
              }),
              defineArrayMember({
                name: "internalLink",
                type: "object",
                title: "Internal Article Link",
                fields: [
                  defineField({
                    name: "reference",
                    type: "reference",
                    to: [{ type: "article" }],
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt_text_hi", type: "string", title: "Alt Text (Hindi)" }),
            defineField({ name: "caption_hi", type: "string", title: "Caption (Hindi)" }),
            defineField({ name: "credit", type: "string", title: "Credit" }),
          ],
        }),
        defineArrayMember({
          name: "readAlso",
          title: "Read Also (यह भी पढ़ें)",
          type: "object",
          fields: [
            defineField({
              name: "label_hi",
              type: "string",
              initialValue: "यह भी पढ़ें",
            }),
            defineField({
              name: "article",
              type: "reference",
              to: [{ type: "article" }],
              validation: (rule) => rule.required(),
            }),
          ],
        }),
        defineArrayMember({
          name: "factCheck",
          title: "Fact-Check Callout",
          type: "object",
          fields: [
            defineField({ name: "verdict_hi", type: "string", title: "Verdict" }),
            defineField({ name: "claim_hi", type: "text", title: "Claim", rows: 2 }),
            defineField({ name: "truth_hi", type: "text", title: "Truth", rows: 2 }),
          ],
        }),
        defineArrayMember({
          name: "socialEmbed",
          title: "Social Embed (YouTube / X / Instagram)",
          type: "object",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: {
                list: [
                  { title: "YouTube", value: "youtube" },
                  { title: "X (Twitter)", value: "x" },
                  { title: "Instagram", value: "instagram" },
                ],
              },
            }),
            defineField({ name: "url", type: "url", title: "Embed URL" }),
            defineField({ name: "title_hi", type: "string", title: "Embed Title (Hindi)" }),
          ],
        }),
        defineArrayMember({
          name: "inlineAd",
          title: "Inline Ad Slot (300x250)",
          type: "object",
          fields: [
            defineField({
              name: "slot_key",
              type: "string",
              initialValue: "article_inline_1",
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "category_id",
      title: "Primary Category",
      type: "reference",
      group: "taxonomy",
      to: [{ type: "categoryOrRegion" }],
      options: {
        filter: 'kind == "category" && !defined(parent_id)',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subcategory_id",
      title: "Subcategory (Optional)",
      type: "reference",
      group: "taxonomy",
      to: [{ type: "categoryOrRegion" }],
      options: {
        filter: 'kind == "category" && defined(parent_id)',
      },
    }),
    defineField({
      name: "region_id",
      title: "State / Region (Optional)",
      type: "reference",
      group: "taxonomy",
      to: [{ type: "categoryOrRegion" }],
      options: {
        filter: 'kind == "region"',
      },
    }),
    defineField({
      name: "tags",
      title: "Topic Tags",
      type: "array",
      group: "taxonomy",
      of: [defineArrayMember({ type: "reference", to: [{ type: "tag" }] })],
    }),
    defineField({
      name: "author_id",
      title: "Author",
      type: "reference",
      group: "taxonomy",
      to: [{ type: "author" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "status",
      title: "Editorial Status",
      type: "string",
      group: "publishing",
      initialValue: "draft",
      options: {
        list: [
          { title: "Draft", value: "draft" },
          { title: "In Review", value: "in_review" },
          { title: "Scheduled", value: "scheduled" },
          { title: "Published", value: "published" },
          { title: "Archived", value: "archived" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "is_breaking",
      title: "Breaking News Flag",
      type: "boolean",
      group: "publishing",
      initialValue: false,
    }),
    defineField({
      name: "is_live_blog",
      title: "Live Blog Mode",
      type: "boolean",
      group: "publishing",
      initialValue: false,
    }),
    defineField({
      name: "is_opinion",
      title: "In-Depth / Opinion Piece",
      type: "boolean",
      group: "publishing",
      initialValue: false,
    }),
    defineField({
      name: "trending_rank",
      title: "Trending Rank (1-4)",
      type: "number",
      group: "publishing",
      validation: (rule) => rule.integer().min(1).max(10),
    }),
    defineField({
      name: "published_at",
      title: "Published At (IST)",
      type: "datetime",
      group: "publishing",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "updated_at",
      title: "Last Updated At (IST)",
      type: "datetime",
      group: "publishing",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "seo_title",
      title: "SEO Title (max 60 chars)",
      type: "string",
      group: "seo",
      validation: (rule) => rule.max(60).custom(validateHindiUnicode),
    }),
    defineField({
      name: "seo_description",
      title: "SEO Description (max 160 chars)",
      type: "text",
      rows: 2,
      group: "seo",
      validation: (rule) => rule.max(160).custom(validateHindiUnicode),
    }),
    defineField({
      name: "canonical_url",
      title: "Canonical URL",
      type: "url",
      group: "seo",
    }),
  ],
  preview: {
    select: {
      title: "title_hi",
      status: "status",
      category: "category_id.name_hi",
      media: "featured_image.image",
    },
    prepare({ title, status, category, media }) {
      return {
        title: title || "Untitled Article",
        subtitle: `${category ?? "समाचार"} • ${status ?? "draft"}`,
        media,
      };
    },
  },
});
