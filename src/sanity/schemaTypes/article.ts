import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineArrayMember, defineField, defineType } from "sanity";
import { extractPlainTextFromBlocks, generateHinglishSlug } from "@/lib/hindi";
import type { ArticleBodyBlock } from "@/types/cms";
import { AutoSlugInput } from "../components/AutoSlugInput";
import {
  AuthorDropdownInput,
  CategoryDropdownInput,
  RegionDropdownInput,
} from "../components/TaxonomyDropdownInput";
import {
  validateHindiUnicode,
  validateOptionalAsciiSlug,
  validateSafeExternalUrl,
  validateSocialEmbed,
} from "./validation";

export const article = defineType({
  name: "article",
  title: "Post (News Article)",
  type: "document",
  icon: DocumentTextIcon,
  initialValue: () => ({
    status: "draft",
    is_breaking: false,
    is_breaking_bulletin: false,
    is_opinion: false,
  }),
  fieldsets: [
    {
      name: "classification",
      title: "Category & State",
      options: { columns: 2 },
    },
    {
      name: "moreOptions",
      title: "More Options (Summary, SEO, URL & Status)",
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: "title_hi",
      title: "Headline",
      description: "Enter the news headline. Drafts stay private until published.",
      type: "string",
      validation: (rule) =>
        rule
          .required()
          .error("Please enter a headline.")
          .max(110)
          .warning("Keep the headline under 110 characters for best mobile display.")
          .custom(validateHindiUnicode),
    }),
    defineField({
      name: "featured_image",
      title: "Featured Photo",
      description: "Upload the main photo for this post (optional for short bulletins).",
      type: "object",
      fieldsets: [
        {
          name: "imageDetails",
          title: "Caption, Credit & External URL (Optional)",
          options: { collapsible: true, collapsed: true },
        },
      ],
      fields: [
        defineField({
          name: "image",
          title: "Upload Photo",
          type: "image",
          options: { hotspot: true },
        }),
        defineField({
          name: "alt_text_hi",
          title: "Photo Description (Alt Text)",
          description: "Required when a photo is added.",
          type: "string",
          validation: (rule) =>
            rule.custom((val, context) => {
              const parent = context.parent as
                | { image?: { asset?: unknown }; asset_url?: string }
                | undefined;
              const hasMedia = Boolean(
                parent?.image?.asset || parent?.asset_url?.trim()
              );
              if (hasMedia && !val?.trim()) {
                return "Please add a short photo description (alt text).";
              }
              return validateHindiUnicode(val);
            }),
        }),
        defineField({
          name: "caption_hi",
          title: "Photo Caption",
          type: "string",
          fieldset: "imageDetails",
          validation: (rule) => rule.custom(validateHindiUnicode),
        }),
        defineField({
          name: "credit",
          title: "Photo Credit",
          type: "string",
          fieldset: "imageDetails",
        }),
        defineField({
          name: "asset_url",
          title: "External Image URL (only if not uploading above)",
          type: "url",
          fieldset: "imageDetails",
          validation: (rule) => rule.custom(validateSafeExternalUrl),
        }),
      ],
    }),
    defineField({
      name: "body",
      title: "Story Content",
      description:
        "Write the article here. Use + or the toolbar to add photos, headings, quotes, links, or YouTube/X/Instagram embeds.",
      type: "array",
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
                    title: "URL",
                    validation: (rule) =>
                      rule.required().custom(validateSafeExternalUrl),
                  }),
                ],
              }),
              defineArrayMember({
                name: "internalLink",
                type: "object",
                title: "Link to Another Post",
                fields: [
                  defineField({
                    name: "reference",
                    title: "Select Post",
                    type: "reference",
                    to: [{ type: "article" }],
                    options: {
                      filter: 'coalesce(status, "published") == "published"',
                    },
                    validation: (rule) => rule.required(),
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          type: "image",
          title: "Photo",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt_text_hi",
              type: "string",
              title: "Photo Description (Alt Text)",
              validation: (rule) =>
                rule
                  .required()
                  .error("Add alt text for this inline photo.")
                  .custom(validateHindiUnicode),
            }),
            defineField({
              name: "caption_hi",
              type: "string",
              title: "Caption (Optional)",
              validation: (rule) => rule.custom(validateHindiUnicode),
            }),
            defineField({
              name: "credit",
              type: "string",
              title: "Credit (Optional)",
            }),
          ],
        }),
        defineArrayMember({
          name: "socialEmbed",
          title: "YouTube / X / Instagram Embed",
          type: "object",
          fields: [
            defineField({
              name: "platform",
              title: "Platform",
              type: "string",
              initialValue: "youtube",
              options: {
                list: [
                  { title: "YouTube", value: "youtube" },
                  { title: "X (Twitter)", value: "x" },
                  { title: "Instagram", value: "instagram" },
                ],
              },
            }),
            defineField({
              name: "url",
              type: "url",
              title: "Video or Post URL",
              validation: (rule) =>
                rule.custom((val, context) => {
                  const parent = context.parent as { platform?: string } | undefined;
                  return validateSocialEmbed(parent?.platform, val);
                }),
            }),
            defineField({
              name: "title_hi",
              type: "string",
              title: "Title (Optional)",
              validation: (rule) => rule.custom(validateHindiUnicode),
            }),
          ],
        }),
      ],
      validation: (rule) =>
        rule.custom((value, context) => {
          const blocks = (value as ArticleBodyBlock[] | undefined) ?? [];
          const doc = context.document as
            | { is_breaking_bulletin?: boolean }
            | undefined;
          const plain = extractPlainTextFromBlocks(blocks);
          const minChars = doc?.is_breaking_bulletin ? 10 : 20;
          if (plain.length < minChars) {
            return doc?.is_breaking_bulletin
              ? "Breaking bulletin requires at least 10 characters of text."
              : "Story content is too short. Write at least one meaningful paragraph before publishing.";
          }
          const legacyCheck = validateHindiUnicode(plain);
          if (legacyCheck !== true) return legacyCheck;
          return true;
        }),
    }),
    defineField({
      name: "category_id",
      title: "Category",
      description: "Choose the primary section for this story.",
      type: "reference",
      fieldset: "classification",
      to: [{ type: "categoryOrRegion" }],
      components: { input: CategoryDropdownInput },
      options: {
        filter: 'kind == "category" && !defined(parent_id)',
      },
      validation: (rule) =>
        rule.required().error("Please select a category before publishing."),
    }),
    defineField({
      name: "region_id",
      title: "State / City (Optional)",
      description: "Only needed for regional news.",
      type: "reference",
      fieldset: "classification",
      to: [{ type: "categoryOrRegion" }],
      components: { input: RegionDropdownInput },
      options: {
        filter: 'kind == "region"',
      },
    }),
    defineField({
      name: "author_id",
      title: "Author / Desk",
      description: "Defaults to Taaza Samachar Desk unless you pick another author.",
      type: "reference",
      components: { input: AuthorDropdownInput },
      to: [{ type: "author" }],
      validation: (rule) =>
        rule.required().error("Please select an author or the newsroom desk."),
    }),

    // --- MORE OPTIONS (COLLAPSED BY DEFAULT) ---
    defineField({
      name: "summary_hi",
      title: "Short Summary (Optional)",
      description: "2-3 line summary shown on cards. Auto-generated from the story if blank.",
      type: "text",
      rows: 2,
      fieldset: "moreOptions",
      validation: (rule) =>
        rule
          .max(200)
          .warning("Keep summary under 200 characters.")
          .custom(validateHindiUnicode),
    }),
    defineField({
      name: "highlights_hi",
      title: "Key Bullet Highlights (Optional)",
      type: "array",
      fieldset: "moreOptions",
      of: [
        defineArrayMember({
          type: "string",
          validation: (rule) => rule.custom(validateHindiUnicode),
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "is_opinion",
      title: "Show in Opinion & Analysis Section",
      type: "boolean",
      fieldset: "moreOptions",
      initialValue: false,
    }),
    defineField({
      name: "is_breaking_bulletin",
      title: "Short Breaking Bulletin (Allows shorter text without photo)",
      type: "boolean",
      fieldset: "moreOptions",
      initialValue: false,
    }),
    defineField({
      name: "slug_en",
      title: "Permalink / URL Slug (Auto-generated on publish)",
      description: "Created automatically from Headline on first publish. Locked once live.",
      type: "slug",
      fieldset: "moreOptions",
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
            `count(*[_type == "article" && slug_en.current == $slug && !(_id in [$draftId, $pubId])])`,
            { slug, draftId: `drafts.${cleanId}`, pubId: cleanId }
          );
          return count === 0;
        },
      },
      readOnly: ({ document }) =>
        Boolean(document?.published_at) &&
        Boolean((document?.slug_en as { current?: string } | undefined)?.current),
      validation: (rule) => rule.custom(validateOptionalAsciiSlug),
    }),
    defineField({
      name: "section_slug",
      title: "URL Section Segment (Auto-locked on first publish)",
      type: "string",
      fieldset: "moreOptions",
      readOnly: ({ document }) => Boolean(document?.published_at),
    }),
    defineField({
      name: "previous_slugs",
      title: "Previous Slugs (Auto-tracked for 301 Redirects)",
      type: "array",
      fieldset: "moreOptions",
      of: [defineArrayMember({ type: "string" })],
      readOnly: true,
    }),
    defineField({
      name: "status",
      title: "Workflow Status",
      type: "string",
      fieldset: "moreOptions",
      initialValue: "draft",
      options: {
        list: [
          { title: "Draft (Private working copy)", value: "draft" },
          { title: "Ready for Review", value: "in_review" },
          { title: "Scheduled (Private until Publish Time)", value: "scheduled" },
          { title: "Published (Live on website)", value: "published" },
          { title: "Archived (Withdrawn, recoverable)", value: "archived" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "published_at",
      title: "First Publication Date & Time (UTC)",
      type: "datetime",
      fieldset: "moreOptions",
    }),
    defineField({
      name: "updated_at",
      title: "Last Modified Date & Time (UTC)",
      type: "datetime",
      fieldset: "moreOptions",
      readOnly: true,
    }),
    defineField({
      name: "seo_title",
      title: "SEO Title (max 60 chars)",
      type: "string",
      fieldset: "moreOptions",
      validation: (rule) => rule.max(60).custom(validateHindiUnicode),
    }),
    defineField({
      name: "seo_description",
      title: "SEO Description (max 160 chars)",
      type: "text",
      rows: 2,
      fieldset: "moreOptions",
      validation: (rule) => rule.max(160).custom(validateHindiUnicode),
    }),
    defineField({
      name: "trending_rank",
      title: "Fallback Trending Rank (1–10, Optional)",
      type: "number",
      fieldset: "moreOptions",
      validation: (rule) => rule.integer().min(1).max(10),
    }),

    // Legacy fields preserved hidden & read-only so existing documents never show warnings
    defineField({
      name: "is_breaking",
      title: "Legacy Breaking Flag",
      type: "boolean",
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: "is_live_blog",
      title: "Legacy Live Blog Flag",
      type: "boolean",
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: "subcategory_id",
      title: "Legacy Subcategory",
      type: "reference",
      to: [{ type: "categoryOrRegion" }],
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: "tags",
      title: "Legacy Tags",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "tag" }] })],
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: "canonical_url",
      title: "Legacy Canonical URL",
      type: "url",
      hidden: true,
      readOnly: true,
    }),
  ],
  preview: {
    select: {
      title: "title_hi",
      status: "status",
      category: "category_id.name_hi",
      media: "featured_image.image",
      publishedAt: "published_at",
    },
    prepare({ title, status, category, media, publishedAt }) {
      const badgeMap: Record<string, string> = {
        draft: "Draft",
        in_review: "Ready for Review",
        scheduled: "Scheduled",
        published: "Published",
        archived: "Archived",
      };
      const badge = badgeMap[status || "draft"] || "Draft";
      const dateStr = publishedAt
        ? ` • ${new Date(publishedAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}`
        : "";
      return {
        title: title || "Untitled Draft",
        subtitle: `${category ?? "No Category"} • ${badge}${dateStr}`,
        media,
      };
    },
  },
});
