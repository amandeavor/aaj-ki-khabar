import { ControlsIcon } from "@sanity/icons/Controls";
import { defineArrayMember, defineField, defineType } from "sanity";
import { CategoryDropdownInput } from "../components/TaxonomyDropdownInput";
import { validateHindiUnicode } from "./validation";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Homepage Layout & Site Settings",
  type: "document",
  icon: ControlsIcon,
  groups: [
    { name: "layout", title: "Homepage Layout", default: true },
    { name: "brand", title: "Header, Footer & Contact" },
  ],
  fields: [
    defineField({
      name: "featured_lead",
      title: "Pin Top Lead Story (Optional)",
      description:
        "Choose a specific post to pin at the top of the homepage. Leave empty to automatically show the newest post.",
      type: "reference",
      group: "layout",
      to: [{ type: "article" }],
      options: {
        filter: '!defined(status) || status == "published"',
      },
    }),
    defineField({
      name: "show_breaking_ticker",
      title: "Show Breaking News Bar",
      type: "boolean",
      group: "layout",
      initialValue: true,
    }),
    defineField({
      name: "show_latest_wire",
      title: "Show Latest News Sidebar",
      type: "boolean",
      group: "layout",
      initialValue: true,
    }),
    defineField({
      name: "show_regional_section",
      title: "Show State / Regional News Section",
      type: "boolean",
      group: "layout",
      initialValue: true,
    }),
    defineField({
      name: "show_trending_section",
      title: "Show Trending News Section",
      type: "boolean",
      group: "layout",
      initialValue: true,
    }),
    defineField({
      name: "homepage_category_modules",
      title: "Homepage Category Sections",
      description:
        "Pick which categories appear on the homepage and in what order. Leave empty to use the default category sections.",
      type: "array",
      group: "layout",
      of: [
        defineArrayMember({
          type: "object",
          name: "categorySectionItem",
          title: "Category Section",
          fields: [
            defineField({
              name: "category_id",
              title: "Select Category",
              type: "reference",
              components: { input: CategoryDropdownInput },
              to: [{ type: "categoryOrRegion" }],
              options: {
                filter: 'kind == "category" && !defined(parent_id)',
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "title_hi",
              title: "Section Heading Override (Optional)",
              type: "string",
              validation: (rule) => rule.custom(validateHindiUnicode),
            }),
            defineField({
              name: "max_items",
              title: "Number of Posts to Show (1 featured + list)",
              type: "number",
              initialValue: 4,
              validation: (rule) => rule.integer().min(1).max(8),
            }),
          ],
          preview: {
            select: {
              customTitle: "title_hi",
              catTitle: "category_id.name_hi",
              maxItems: "max_items",
            },
            prepare({ customTitle, catTitle, maxItems }) {
              return {
                title: customTitle || catTitle || "Category Section",
                subtitle: `${catTitle ?? ""} • ${maxItems ?? 4} posts`,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "show_opinion_section",
      title: "Show Opinion & Analysis Section",
      type: "boolean",
      group: "layout",
      initialValue: true,
    }),
    defineField({
      name: "site_title_hi",
      title: "Website Name (Display)",
      type: "string",
      group: "brand",
      initialValue: "ताज़ा समाचार",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "site_tagline_en",
      title: "Website Tagline (English)",
      type: "string",
      group: "brand",
      initialValue: "Taaza Samachar",
    }),
    defineField({
      name: "header_nav_categories",
      title: "Top Navigation Menu Categories",
      description:
        "Customize which categories appear in the top navigation bar. Leave empty for default menu.",
      type: "array",
      group: "brand",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "categoryOrRegion" }],
          options: {
            filter: 'kind == "category" && !defined(parent_id)',
          },
        }),
      ],
    }),
    defineField({
      name: "footer_about_hi",
      title: "Footer About Description",
      type: "text",
      rows: 3,
      group: "brand",
      initialValue: "निष्पक्ष और तथ्यपरक हिंदी डिजिटल समाचार पोर्टल।",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "contact_email",
      title: "Editorial Email (Optional — only shown if filled)",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "contact_phone",
      title: "Contact Phone (Optional — only shown if filled)",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "office_address",
      title: "Office Address (Optional — only shown if filled)",
      type: "text",
      rows: 2,
      group: "brand",
    }),
    defineField({
      name: "grievance_officer_name",
      title: "Grievance Officer Name (Optional)",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "grievance_officer_email",
      title: "Grievance Officer Email (Optional)",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "whatsapp_url",
      title: "WhatsApp Channel URL (Optional — only shown if filled)",
      type: "url",
      group: "brand",
    }),
    defineField({
      name: "youtube_url",
      title: "YouTube Channel URL (Optional — only shown if filled)",
      type: "url",
      group: "brand",
    }),
    defineField({
      name: "x_url",
      title: "X (Twitter) Profile URL (Optional — only shown if filled)",
      type: "url",
      group: "brand",
    }),
    // Legacy field preserved hidden & read-only so existing settings documents never warn
    defineField({
      name: "show_visual_video_section",
      title: "Legacy Visual & Video Section Toggle",
      type: "boolean",
      hidden: true,
      readOnly: true,
    }),
  ],
  preview: {
    prepare() {
      return {
        title: "Homepage Layout & Site Settings",
        subtitle: "Toggle sections, pin lead story, edit contact & social links",
      };
    },
  },
});
