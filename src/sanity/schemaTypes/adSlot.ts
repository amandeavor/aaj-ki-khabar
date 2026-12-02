import { defineField, defineType } from "sanity";

export const adSlot = defineType({
  name: "adSlot",
  title: "Ad Slot",
  type: "document",
  fields: [
    defineField({
      name: "slot_key",
      title: "Slot Key",
      type: "string",
      description: "Unique identifier (e.g. home_top, home_mid_1, article_inline_1)",
      validation: (rule) => rule.required().regex(/^[a-z0-9_]+$/),
    }),
    defineField({
      name: "ad_code",
      title: "Ad Script / Tag Payload",
      type: "text",
      rows: 5,
    }),
    defineField({
      name: "min_height_desktop",
      title: "Min Height Desktop (px)",
      type: "number",
      initialValue: 90,
      validation: (rule) => rule.required().integer().min(50),
    }),
    defineField({
      name: "min_height_mobile",
      title: "Min Height Mobile (px)",
      type: "number",
      initialValue: 100,
      validation: (rule) => rule.required().integer().min(50),
    }),
    defineField({
      name: "is_active",
      title: "Is Active",
      type: "boolean",
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      title: "slot_key",
      active: "is_active",
      desktop: "min_height_desktop",
      mobile: "min_height_mobile",
    },
    prepare({ title, active, desktop, mobile }) {
      return {
        title: title || "Ad Slot",
        subtitle: `${active ? "Active" : "Paused"} • Desktop ${desktop}px / Mobile ${mobile}px`,
      };
    },
  },
});
