import { LinkIcon } from "@sanity/icons/Link";
import { defineField, defineType } from "sanity";
import { normalizeUrlPath } from "@/lib/urls";

export const redirect = defineType({
  name: "redirect",
  title: "URL Redirect",
  type: "document",
  icon: LinkIcon,
  fields: [
    defineField({
      name: "from_path",
      title: "Old Path (e.g. /india/old-story-slug)",
      type: "string",
      validation: (rule) =>
        rule
          .required()
          .custom((val) => {
            if (!val?.trim()) return "Enter the old path starting with /.";
            const norm = normalizeUrlPath(val);
            if (norm === "/") return "Root path / cannot be redirected.";
            if (norm.startsWith("/studio") || norm.startsWith("/api")) {
              return "System paths (/studio, /api) cannot be redirected.";
            }
            return true;
          }),
    }),
    defineField({
      name: "to_path",
      title: "New Target Path (e.g. /india/new-story-slug)",
      type: "string",
      validation: (rule) =>
        rule
          .required()
          .custom(async (val, context) => {
            if (!val?.trim()) return "Enter the target path.";
            const raw = val.trim();
            if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
              return "Target path must be a relative internal path starting with a single / (e.g. /india/new-slug).";
            }
            const doc = context.document as { from_path?: string; _id?: string } | undefined;
            const normTo = normalizeUrlPath(val);
            const normFrom = normalizeUrlPath(doc?.from_path);
            if (normTo === normFrom) {
              return "Target path cannot be the same as the old path (redirect loop).";
            }
            const client = context.getClient({ apiVersion: "2026-02-01" });
            const reverseLoop = await client.fetch<number>(
              `count(*[_type == "redirect" && lower(from_path) == $to && lower(to_path) == $from])`,
              { to: normTo, from: normFrom }
            );
            if (reverseLoop > 0) {
              return "This creates a redirect loop with an existing redirect.";
            }
            return true;
          }),
    }),
    defineField({
      name: "permanent",
      title: "Permanent Redirect (308 / 301)",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "note",
      title: "Reason / Note (Optional)",
      type: "string",
    }),
  ],
  preview: {
    select: {
      from: "from_path",
      to: "to_path",
      permanent: "permanent",
    },
    prepare({ from, to, permanent }) {
      return {
        title: `${from || "?"} → ${to || "?"}`,
        subtitle: permanent !== false ? "Permanent (308)" : "Temporary (307)",
      };
    },
  },
});
