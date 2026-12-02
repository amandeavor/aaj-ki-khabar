import { defineArrayMember, defineField, defineType } from "sanity";
import { validateHindiUnicode } from "./validation";

export const liveUpdate = defineType({
  name: "liveUpdate",
  title: "Live Blog Update",
  type: "document",
  fields: [
    defineField({
      name: "article_id",
      title: "Parent Live Blog Article",
      type: "reference",
      to: [{ type: "article" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "timestamp_ist",
      title: "Update Timestamp (IST)",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "headline_hi",
      title: "Update Headline (Hindi)",
      type: "string",
      validation: (rule) => rule.required().max(140).custom(validateHindiUnicode),
    }),
    defineField({
      name: "body",
      title: "Update Body",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Normal", value: "normal" }],
        }),
      ],
    }),
    defineField({
      name: "is_pinned",
      title: "Pin as Key Event",
      type: "boolean",
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: "headline_hi",
      pinned: "is_pinned",
      ts: "timestamp_ist",
    },
    prepare({ title, pinned, ts }) {
      return {
        title: title || "Live Update",
        subtitle: `${pinned ? "📌 Pinned • " : ""}${ts ?? ""}`,
      };
    },
  },
});
