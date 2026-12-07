import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { defineArrayMember, defineField, defineType } from "sanity";
import { generateHinglishSlug } from "@/lib/hindi";
import { AutoSlugInput } from "../components/AutoSlugInput";
import {
  AuthorDropdownInput,
  CategoryDropdownInput,
  RegionDropdownInput,
} from "../components/TaxonomyDropdownInput";
import { ensureStarterTaxonomy } from "../lib/seedTaxonomy";
import { validateHindiUnicode, validateOptionalAsciiSlug } from "./validation";

export const article = defineType({
  name: "article",
  title: "Post (News Article)",
  type: "document",
  icon: DocumentTextIcon,
  initialValue: async (_params, context) => {
    const client = context.getClient({ apiVersion: "2026-02-01" });
    const seeded = await ensureStarterTaxonomy(client).catch(() => ({
      categories: [],
      authors: [],
    }));
    const categoryId = seeded.categories[0]?._id;
    const authorId = seeded.authors[0]?._id;

    const nowIso = new Date().toISOString();
    return {
      status: "published",
      is_breaking: false,
      is_opinion: false,
      published_at: nowIso,
      updated_at: nowIso,
      ...(categoryId
        ? { category_id: { _type: "reference", _ref: categoryId } }
        : {}),
      ...(authorId
        ? { author_id: { _type: "reference", _ref: authorId } }
        : {}),
    };
  },
  groups: [
    { name: "write", title: "Write Post", default: true },
    { name: "advanced", title: "More Options" },
  ],
  fieldsets: [
    {
      name: "classification",
      title: "Category & State",
      options: { columns: 2 },
    },
    {
      name: "highlights",
      title: "Homepage Placement Flags (Optional)",
      options: { collapsible: true, collapsed: true },
    },
    {
      name: "seo",
      title: "SEO Settings (Optional — defaults to Headline)",
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: "title_hi",
      title: "Headline",
      description:
        "Enter the news headline. Clicking Publish below makes this post live on the website.",
      type: "string",
      group: "write",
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
      title: "Featured Image",
      description: "Upload the main photo for this post.",
      type: "object",
      group: "write",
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
          name: "alt_text_hi",
          title: "Alt Text (defaults to Headline if empty)",
          type: "string",
          fieldset: "imageDetails",
          validation: (rule) => rule.custom(validateHindiUnicode),
        }),
        defineField({
          name: "asset_url",
          title: "External Image URL (only if not uploading above)",
          type: "url",
          fieldset: "imageDetails",
        }),
      ],
    }),
    defineField({
      name: "body",
      title: "Story Content",
      description:
        "Write the full article here. Use the + button or toolbar to add photos, headings, quotes, or YouTube videos.",
      type: "array",
      group: "write",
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
                title: "External Link",
                fields: [
                  defineField({ name: "href", type: "url", title: "URL" }),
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
            defineField({ name: "caption_hi", type: "string", title: "Caption (Optional)" }),
            defineField({ name: "credit", type: "string", title: "Credit (Optional)" }),
            defineField({ name: "alt_text_hi", type: "string", title: "Alt Text (Optional)" }),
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
            defineField({ name: "url", type: "url", title: "Video or Post URL" }),
            defineField({ name: "title_hi", type: "string", title: "Title (Optional)" }),
          ],
        }),
      ],
    }),
    defineField({
      name: "category_id",
      title: "Category",
      description: "Choose where this post appears (defaults to India/General).",
      type: "reference",
      group: "write",
      fieldset: "classification",
      to: [{ type: "categoryOrRegion" }],
      components: { input: CategoryDropdownInput },
      options: {
        filter: 'kind == "category" && !defined(parent_id)',
      },
    }),
    defineField({
      name: "region_id",
      title: "State / City (Optional)",
      description: "Select a state if this is regional news.",
      type: "reference",
      group: "write",
      fieldset: "classification",
      to: [{ type: "categoryOrRegion" }],
      components: { input: RegionDropdownInput },
      options: {
        filter: 'kind == "region"',
      },
    }),
    defineField({
      name: "summary_hi",
      title: "Short Summary (Optional)",
      description: "2-3 line summary shown on cards. Auto-generated from the story if left blank.",
      type: "text",
      rows: 2,
      group: "write",
      validation: (rule) =>
        rule
          .max(200)
          .warning("Keep summary under 200 characters.")
          .custom(validateHindiUnicode),
    }),
    defineField({
      name: "is_breaking",
      title: "Show as Breaking News",
      type: "boolean",
      group: "write",
      fieldset: "highlights",
      initialValue: false,
    }),
    defineField({
      name: "is_opinion",
      title: "Show in Opinion / Analysis Section",
      type: "boolean",
      group: "write",
      fieldset: "highlights",
      initialValue: false,
    }),
    defineField({
      name: "trending_rank",
      title: "Trending Rank (1–4, Optional)",
      type: "number",
      group: "write",
      fieldset: "highlights",
      validation: (rule) => rule.integer().min(1).max(10),
    }),
    defineField({
      name: "slug_en",
      title: "Permalink / URL Slug (Auto-generated)",
      description: "Automatically created from your headline. Usually no need to change.",
      type: "slug",
      group: "advanced",
      components: { input: AutoSlugInput },
      options: {
        source: "title_hi",
        slugify: (input: string) => generateHinglishSlug(input),
      },
      readOnly: ({ document }) =>
        document?.status === "published" &&
        Boolean((document?.slug_en as { current?: string } | undefined)?.current),
      validation: (rule) => rule.custom(validateOptionalAsciiSlug),
    }),
    defineField({
      name: "author_id",
      title: "Author (Optional)",
      description: "Defaults to Taaza Samachar Desk.",
      type: "reference",
      group: "advanced",
      components: { input: AuthorDropdownInput },
      to: [{ type: "author" }],
    }),
    defineField({
      name: "highlights_hi",
      title: "Key Bullet Highlights (Optional)",
      description: "Optional key bullet points shown at the top of the story.",
      type: "array",
      group: "advanced",
      of: [
        defineArrayMember({
          type: "string",
          validation: (rule) => rule.custom(validateHindiUnicode),
        }),
      ],
      validation: (rule) => rule.max(4),
    }),
    defineField({
      name: "status",
      title: "Visibility Status",
      description:
        "Keep as Published so clicking the Publish button makes this post live immediately. Choose Archived to hide a published post without deleting it.",
      type: "string",
      group: "advanced",
      initialValue: "published",
      options: {
        list: [
          { title: "Published (Live on website)", value: "published" },
          { title: "Archived (Hidden from website)", value: "archived" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "published_at",
      title: "Publish Date & Time",
      description: "Automatically filled with today's date and time.",
      type: "datetime",
      group: "advanced",
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: "updated_at",
      title: "Last Updated Date & Time",
      type: "datetime",
      group: "advanced",
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: "seo_title",
      title: "SEO Title (max 60 chars)",
      type: "string",
      group: "advanced",
      fieldset: "seo",
      validation: (rule) => rule.max(60).custom(validateHindiUnicode),
    }),
    defineField({
      name: "seo_description",
      title: "SEO Description (max 160 chars)",
      type: "text",
      rows: 2,
      group: "advanced",
      fieldset: "seo",
      validation: (rule) => rule.max(160).custom(validateHindiUnicode),
    }),
    // Legacy fields preserved hidden & read-only so older drafts never show "Unknown field found"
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
      breaking: "is_breaking",
    },
    prepare({ title, status, category, media, breaking }) {
      const badge =
        status === "draft" ? "Draft" : status === "archived" ? "Archived" : "Published";
      return {
        title: title || "Untitled Post",
        subtitle: `${category ?? "General"} • ${badge}${breaking ? " • Breaking" : ""}`,
        media,
      };
    },
  },
});
