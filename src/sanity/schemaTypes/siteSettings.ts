import { ControlsIcon } from "@sanity/icons/Controls";
import { defineArrayMember, defineField, defineType } from "sanity";
import { CategoryDropdownInput } from "../components/TaxonomyDropdownInput";
import { validateHindiUnicode, validateSafeExternalUrl } from "./validation";

function createNavLinkMember(name: string, title: string, includeIcon = false) {
  return defineArrayMember({
    name,
    title,
    type: "object",
    fields: [
      defineField({
        name: "label_hi",
        title: "Menu Label",
        type: "string",
        validation: (rule) => rule.required().custom(validateHindiUnicode),
      }),
      defineField({
        name: "target_type",
        title: "Link Destination",
        type: "string",
        initialValue: "category",
        options: {
          list: [
            { title: "Homepage (/)", value: "home" },
            { title: "Category Archive", value: "category" },
            { title: "State / Region Archive", value: "region" },
            { title: "CMS Page (About, Contact, Policy, Custom)", value: "page" },
            { title: "Search Page (/search)", value: "search" },
            { title: "External URL", value: "external" },
          ],
          layout: "dropdown",
        },
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: "category_ref",
        title: "Select Category",
        type: "reference",
        to: [{ type: "categoryOrRegion" }],
        options: { filter: 'kind == "category" && !defined(parent_id)' },
        hidden: ({ parent }) => parent?.target_type !== "category",
      }),
      defineField({
        name: "region_ref",
        title: "Select State / Region",
        type: "reference",
        to: [{ type: "categoryOrRegion" }],
        options: { filter: 'kind == "region"' },
        hidden: ({ parent }) => parent?.target_type !== "region",
      }),
      defineField({
        name: "page_ref",
        title: "Select Page",
        type: "reference",
        to: [{ type: "page" }],
        hidden: ({ parent }) => parent?.target_type !== "page",
      }),
      defineField({
        name: "external_url",
        title: "External URL (https://...)",
        type: "url",
        hidden: ({ parent }) => parent?.target_type !== "external",
        validation: (rule) => rule.custom(validateSafeExternalUrl),
      }),
      ...(includeIcon
        ? [
            defineField({
              name: "icon",
              title: "Tab Icon",
              type: "string",
              initialValue: "news",
              options: {
                list: [
                  { title: "Home", value: "home" },
                  { title: "News / Newspaper", value: "news" },
                  { title: "State / Location Pin", value: "state" },
                  { title: "Search", value: "search" },
                  { title: "Page / Document", value: "page" },
                  { title: "External Link", value: "link" },
                ],
              },
            }),
          ]
        : []),
    ],
    preview: {
      select: {
        title: "label_hi",
        type: "target_type",
      },
      prepare({ title, type }) {
        return {
          title: title || "Menu Link",
          subtitle: `Target: ${type || "category"}`,
        };
      },
    },
  });
}

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Homepage, Menus & Site Settings",
  type: "document",
  icon: ControlsIcon,
  groups: [
    { name: "layout", title: "Homepage", default: true },
    { name: "menus", title: "Menus & Navigation" },
    { name: "brand", title: "Branding, Contact & SEO" },
    { name: "templates", title: "Templates" },
  ],
  fields: [
    // --- HOMEPAGE ---
    defineField({
      name: "featured_lead",
      title: "Pin Top Lead Story (Optional)",
      description:
        "Pin any published story as the main lead headline (even older stories). Leave empty for automatic newest story.",
      type: "reference",
      group: "layout",
      to: [{ type: "article" }],
      options: {
        filter: 'coalesce(status, "published") == "published"',
      },
    }),
    defineField({
      name: "supporting_leads",
      title: "Supporting Lead Stories (Up to 3, Optional)",
      description:
        "Choose up to 3 supporting stories below the lead headline. Unused slots fill automatically from the newest stories.",
      type: "array",
      group: "layout",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "article" }],
          options: {
            filter: 'coalesce(status, "published") == "published"',
          },
        }),
      ],
      validation: (rule) => rule.max(3).unique(),
    }),
    defineField({
      name: "homepage_sections",
      title: "Homepage Section Order, Titles & Layouts",
      description:
        "Drag to reorder Top Stories, State News, Trending, Category Sections, and Opinion & Analysis. Toggle visibility, rename headings, or pick a presentation style.",
      type: "array",
      group: "layout",
      of: [
        defineArrayMember({
          name: "homepageSectionItem",
          title: "Homepage Section",
          type: "object",
          fields: [
            defineField({
              name: "section_type",
              title: "Section",
              type: "string",
              options: {
                list: [
                  { title: "Top Stories & Latest News", value: "hero" },
                  { title: "State / Regional News", value: "regional" },
                  { title: "Trending News", value: "trending" },
                  { title: "Category Sections", value: "categories" },
                  { title: "Opinion & Analysis", value: "opinion" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "enabled",
              title: "Show on Homepage",
              type: "boolean",
              initialValue: true,
            }),
            defineField({
              name: "title_hi",
              title: "Section Heading (Optional override)",
              type: "string",
              validation: (rule) => rule.custom(validateHindiUnicode),
            }),
            defineField({
              name: "latest_title_hi",
              title: "Latest News Sidebar Heading (Top Stories section only)",
              type: "string",
              hidden: ({ parent }) => parent?.section_type !== "hero",
              validation: (rule) => rule.custom(validateHindiUnicode),
            }),
            defineField({
              name: "presentation",
              title: "Presentation Style",
              type: "string",
              initialValue: "default",
              options: {
                list: [
                  { title: "Default Editorial Layout", value: "default" },
                  { title: "Compact / Stacked Layout", value: "compact" },
                ],
              },
            }),
            defineField({
              name: "max_items",
              title: "Number of Stories Shown (Optional)",
              type: "number",
              validation: (rule) => rule.integer().min(1).max(12),
            }),
          ],
          preview: {
            select: {
              type: "section_type",
              title: "title_hi",
              enabled: "enabled",
              presentation: "presentation",
            },
            prepare({ type, title, enabled, presentation }) {
              const names: Record<string, string> = {
                hero: "Top Stories & Latest News",
                regional: "State / Regional News",
                trending: "Trending News",
                categories: "Category Sections",
                opinion: "Opinion & Analysis",
              };
              return {
                title: title || names[type || ""] || "Section",
                subtitle: `${enabled === false ? "Hidden" : "Visible"} • ${presentation === "compact" ? "Compact" : "Default"}`,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "trending_articles",
      title: "Curated Trending Stories (Ordered, Up to 4)",
      description:
        "Pick and order the stories shown in Trending. If left empty, falls back to posts with a Trending Rank.",
      type: "array",
      group: "layout",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "article" }],
          options: {
            filter: 'coalesce(status, "published") == "published"',
          },
        }),
      ],
      validation: (rule) => rule.max(4).unique(),
    }),
    defineField({
      name: "homepage_category_modules",
      title: "Homepage Category Sections",
      description:
        "Pick which categories appear on the homepage, in what order, how many posts each shows, and its layout.",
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
              title: "Number of Posts to Show",
              type: "number",
              initialValue: 4,
              validation: (rule) => rule.integer().min(1).max(8),
            }),
            defineField({
              name: "presentation",
              title: "Layout Presentation",
              type: "string",
              initialValue: "featured_split",
              options: {
                list: [
                  { title: "Featured Card + List (Default)", value: "featured_split" },
                  { title: "Uniform 4-Card Grid", value: "grid" },
                ],
                layout: "radio",
              },
            }),
          ],
          preview: {
            select: {
              customTitle: "title_hi",
              catTitle: "category_id.name_hi",
              maxItems: "max_items",
              presentation: "presentation",
            },
            prepare({ customTitle, catTitle, maxItems, presentation }) {
              return {
                title: customTitle || catTitle || "Category Section",
                subtitle: `${catTitle ?? ""} • ${maxItems ?? 4} posts • ${presentation === "grid" ? "Grid" : "Featured + List"}`,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "default_region",
      title: "Default State / Region",
      description: "Used as the default tab in State News and the default regional shortcut.",
      type: "reference",
      group: "layout",
      to: [{ type: "categoryOrRegion" }],
      options: {
        filter: 'kind == "region"',
      },
    }),
    defineField({
      name: "opinion_more_label_hi",
      title: "Opinion & Analysis 'View All' Link Label",
      type: "string",
      group: "layout",
      initialValue: "सभी विश्लेषण",
      validation: (rule) => rule.custom(validateHindiUnicode),
    }),
    defineField({
      name: "opinion_more_target",
      title: "Opinion & Analysis 'View All' Target Category",
      description: "Choose which category or page the Opinion section link opens.",
      type: "reference",
      group: "layout",
      to: [{ type: "categoryOrRegion" }, { type: "page" }],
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
      name: "show_opinion_section",
      title: "Show Opinion & Analysis Section",
      type: "boolean",
      group: "layout",
      initialValue: true,
    }),

    // --- MENUS & NAVIGATION ---
    defineField({
      name: "header_menu_items",
      title: "Desktop & Mobile Drawer Navigation Menu",
      description:
        "Configure top navigation links (Home, Categories, States, CMS Pages, or External URLs). Leave empty for default category menu.",
      type: "array",
      group: "menus",
      of: [createNavLinkMember("headerNavLink", "Navigation Link")],
    }),
    defineField({
      name: "mobile_bottom_nav",
      title: "Mobile Bottom Quick Menu (Up to 5 Tabs)",
      description: "Customize the sticky bottom tabs shown on mobile phones.",
      type: "array",
      group: "menus",
      of: [createNavLinkMember("mobileNavLink", "Mobile Tab", true)],
      validation: (rule) => rule.max(5),
    }),
    defineField({
      name: "footer_sections_links",
      title: "Footer Sections Links",
      description: "Links shown in the Footer 'Sections' column. Leave empty for defaults.",
      type: "array",
      group: "menus",
      of: [createNavLinkMember("footerSectionLink", "Footer Section Link")],
    }),
    defineField({
      name: "footer_policy_links",
      title: "Footer Editorial & Policy Links",
      description:
        "Arrange Editorial & Policy links (About, Contact, Policies, Grievance Officer). Required compliance pages remain accessible.",
      type: "array",
      group: "menus",
      of: [createNavLinkMember("footerPolicyLink", "Footer Policy Link")],
    }),
    defineField({
      name: "header_nav_categories",
      title: "Legacy Quick Category Menu (Fallback)",
      description: "Used only if Desktop Navigation Menu above is empty.",
      type: "array",
      group: "menus",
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

    // --- BRANDING, CONTACT & SEO ---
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
      name: "site_logo",
      title: "Site Logo Image (Optional — replaces default icon)",
      type: "image",
      group: "brand",
      options: { hotspot: true },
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
      title: "Editorial Email",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "contact_phone",
      title: "Contact Phone",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "office_address",
      title: "Office Address",
      type: "text",
      rows: 2,
      group: "brand",
    }),
    defineField({
      name: "grievance_officer_name",
      title: "Grievance Officer Name",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "grievance_officer_email",
      title: "Grievance Officer Email",
      type: "string",
      group: "brand",
    }),
    defineField({
      name: "whatsapp_url",
      title: "WhatsApp Channel URL",
      type: "url",
      group: "brand",
      validation: (rule) => rule.custom(validateSafeExternalUrl),
    }),
    defineField({
      name: "youtube_url",
      title: "YouTube Channel URL",
      type: "url",
      group: "brand",
      validation: (rule) => rule.custom(validateSafeExternalUrl),
    }),
    defineField({
      name: "x_url",
      title: "X (Twitter) Profile URL",
      type: "url",
      group: "brand",
      validation: (rule) => rule.custom(validateSafeExternalUrl),
    }),
    defineField({
      name: "default_seo_title",
      title: "Default Site Meta Title",
      type: "string",
      group: "brand",
      validation: (rule) => rule.max(70).custom(validateHindiUnicode),
    }),
    defineField({
      name: "default_seo_description",
      title: "Default Site Meta Description",
      type: "text",
      rows: 2,
      group: "brand",
      validation: (rule) => rule.max(170).custom(validateHindiUnicode),
    }),
    defineField({
      name: "default_og_image",
      title: "Default Social Share Image (1200x630)",
      type: "image",
      group: "brand",
    }),

    // --- TEMPLATES ---
    defineField({
      name: "article_layout",
      title: "Article Page Template Options",
      type: "object",
      group: "templates",
      fields: [
        defineField({
          name: "style",
          title: "Article Layout",
          type: "string",
          initialValue: "sidebar",
          options: {
            list: [
              { title: "Reading Column + Latest News Sidebar (Default)", value: "sidebar" },
              { title: "Centered Single-Column Reading Focus", value: "centered" },
            ],
            layout: "radio",
          },
        }),
        defineField({
          name: "show_highlights",
          title: "Show Key Bullet Highlights Box",
          type: "boolean",
          initialValue: true,
        }),
        defineField({
          name: "show_share_bar",
          title: "Show Social Share Bar",
          type: "boolean",
          initialValue: true,
        }),
        defineField({
          name: "show_related",
          title: "Show Related Stories",
          type: "boolean",
          initialValue: true,
        }),
        defineField({
          name: "show_latest_sidebar",
          title: "Show Latest News in Sidebar",
          type: "boolean",
          initialValue: true,
        }),
        defineField({
          name: "show_author_bio",
          title: "Show Author Card Below Story",
          type: "boolean",
          initialValue: true,
        }),
      ],
    }),
    defineField({
      name: "archive_layout",
      title: "Category / State Archive Template Options",
      type: "object",
      group: "templates",
      fields: [
        defineField({
          name: "style",
          title: "Archive Card Layout",
          type: "string",
          initialValue: "grid",
          options: {
            list: [
              { title: "3-Column Card Grid (Default)", value: "grid" },
              { title: "Compact Editorial List", value: "list" },
            ],
            layout: "radio",
          },
        }),
        defineField({
          name: "posts_per_page",
          title: "Stories Per Archive Page",
          type: "number",
          initialValue: 9,
          validation: (rule) => rule.integer().min(3).max(24),
        }),
        defineField({
          name: "show_description",
          title: "Show Category / State Description",
          type: "boolean",
          initialValue: true,
        }),
      ],
    }),

    // Legacy field preserved hidden & read-only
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
        title: "Homepage, Menus & Site Settings",
        subtitle: "Manage homepage layout, menus, branding, templates & SEO",
      };
    },
  },
});
