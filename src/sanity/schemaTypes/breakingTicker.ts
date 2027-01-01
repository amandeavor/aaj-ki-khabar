import { BoltIcon } from "@sanity/icons/Bolt";
import { defineField, defineType } from "sanity";
import { validateHindiUnicode } from "./validation";

export const breakingTicker = defineType({
  name: "breakingTicker",
  title: "Breaking News Alert",
  type: "document",
  icon: BoltIcon,
  initialValue: () => {
    const now = Date.now();
    return {
      source_mode: "standalone",
      status: "active",
      is_breaking: true,
      started_at: new Date(now).toISOString(),
      expires_at: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
      priority: 1,
    };
  },
  fields: [
    defineField({
      name: "source_mode",
      title: "Alert Source",
      type: "string",
      initialValue: "standalone",
      options: {
        list: [
          { title: "Short Standalone Headline", value: "standalone" },
          { title: "Link a Published Story", value: "story" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "linked_article_id",
      title: "Linked Published Story",
      description: "Pick a live post to link readers directly from the breaking bar.",
      type: "reference",
      to: [{ type: "article" }],
      options: {
        filter: 'coalesce(status, "published") == "published"',
      },
      validation: (rule) =>
        rule.custom((val, context) => {
          const doc = context.document as { source_mode?: string } | undefined;
          if (doc?.source_mode === "story" && !val?._ref) {
            return "Please select a published story to link.";
          }
          return true;
        }),
    }),
    defineField({
      name: "text_hi",
      title: "Breaking Headline",
      description:
        "Required for standalone alerts. For linked stories, leave empty to use the story headline (auto-clears if the story is archived), or type a custom short headline.",
      type: "string",
      validation: (rule) =>
        rule
          .max(140)
          .custom((val, context) => {
            const doc = context.document as
              | { source_mode?: string; linked_article_id?: { _ref?: string } }
              | undefined;
            if (doc?.source_mode !== "story" && !val?.trim()) {
              return "Please enter the breaking news headline.";
            }
            if (!val?.trim() && !doc?.linked_article_id?._ref) {
              return "Enter a headline or link a published story.";
            }
            return validateHindiUnicode(val);
          }),
    }),
    defineField({
      name: "status",
      title: "Alert State",
      description: "Multiple Active alerts rotate automatically in the breaking news bar every 4.5 seconds. Mark an alert Ended to remove it.",
      type: "string",
      initialValue: "active",
      options: {
        list: [
          { title: "Active (Live on website)", value: "active" },
          { title: "Ended (Cleared by editor)", value: "ended" },
          { title: "Superseded (Replaced by newer alert)", value: "superseded" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "is_breaking",
      title: "Active Toggle",
      description: "Keep synced with Alert State. Turn off to hide immediately.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "expires_at",
      title: "End / Auto-Hide Time (Defaults to 24 hours)",
      type: "datetime",
      description: "Breaking strip hides automatically after this time without needing another publish.",
      initialValue: () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    }),
    defineField({
      name: "started_at",
      title: "Started At",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "ended_at",
      title: "Ended At",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "priority",
      title: "Priority Order",
      type: "number",
      initialValue: 1,
      hidden: true,
      validation: (rule) => rule.integer().min(1),
    }),
  ],
  preview: {
    select: {
      title: "text_hi",
      linkedTitle: "linked_article_id.title_hi",
      status: "status",
      active: "is_breaking",
      expiresAt: "expires_at",
    },
    prepare({ title, linkedTitle, status, active, expiresAt }) {
      const displayTitle = title || linkedTitle || "Breaking News";
      const isLive = (status ? status === "active" : Boolean(active)) && (!expiresAt || new Date(expiresAt).getTime() > Date.now());
      const stateLabel =
        status === "superseded"
          ? "Superseded"
          : status === "ended" || !active
            ? "Ended"
            : isLive
              ? "Live"
              : "Expired";
      const expLabel = expiresAt
        ? new Date(expiresAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"
        : "No expiry";
      return {
        title: displayTitle,
        subtitle: `${stateLabel} • ${expLabel}`,
      };
    },
  },
});
