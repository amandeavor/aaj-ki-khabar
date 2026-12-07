import { BoltIcon } from "@sanity/icons/Bolt";
import { ControlsIcon } from "@sanity/icons/Controls";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { EarthGlobeIcon } from "@sanity/icons/EarthGlobe";
import { TagIcon } from "@sanity/icons/Tag";
import { UsersIcon } from "@sanity/icons/Users";
import type { StructureResolver } from "sanity/structure";

/**
 * Minimal WordPress-style English sidebar navigation.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Taaza Samachar CMS")
    .items([
      S.listItem()
        .singleton("siteSettings")
        .title("Homepage Layout & Settings")
        .icon(ControlsIcon),

      S.divider(),

      S.listItem()
        .id("all-articles")
        .title("Posts (Articles)")
        .icon(DocumentsIcon)
        .child(
          S.documentTypeList("article")
            .title("Posts")
            .defaultOrdering([{ field: "published_at", direction: "desc" }])
        ),

      S.listItem()
        .id("breaking-tickers")
        .title("Breaking News Bar")
        .icon(BoltIcon)
        .child(
          S.documentTypeList("breakingTicker")
            .title("Breaking News Bar")
            .defaultOrdering([{ field: "_updatedAt", direction: "desc" }])
        ),

      S.divider(),

      S.listItem()
        .id("categories")
        .title("Categories")
        .icon(TagIcon)
        .child(
          S.documentList()
            .title("Categories")
            .filter('_type == "categoryOrRegion" && kind == "category"')
            .defaultOrdering([{ field: "display_order", direction: "asc" }])
        ),

      S.listItem()
        .id("regions")
        .title("States & Cities")
        .icon(EarthGlobeIcon)
        .child(
          S.documentList()
            .title("States & Cities")
            .filter('_type == "categoryOrRegion" && kind == "region"')
            .defaultOrdering([{ field: "display_order", direction: "asc" }])
        ),

      S.listItem()
        .id("authors")
        .title("Authors")
        .icon(UsersIcon)
        .child(S.documentTypeList("author").title("Authors")),
    ]);
