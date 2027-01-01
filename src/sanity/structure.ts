import { ArchiveIcon } from "@sanity/icons/Archive";
import { BoltIcon } from "@sanity/icons/Bolt";
import { CheckmarkCircleIcon } from "@sanity/icons/CheckmarkCircle";
import { ClockIcon } from "@sanity/icons/Clock";
import { ControlsIcon } from "@sanity/icons/Controls";
import { DocumentIcon } from "@sanity/icons/Document";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { EarthGlobeIcon } from "@sanity/icons/EarthGlobe";
import { EditIcon } from "@sanity/icons/Edit";
import { LinkIcon } from "@sanity/icons/Link";
import { TagIcon } from "@sanity/icons/Tag";
import { UsersIcon } from "@sanity/icons/Users";
import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Taaza Samachar CMS")
    .items([
      S.listItem()
        .singleton("siteSettings")
        .title("Homepage, Menus & Site Settings")
        .icon(ControlsIcon),

      S.divider(),

      S.listItem()
        .id("all-articles")
        .title("All Posts")
        .icon(DocumentsIcon)
        .child(
          S.documentTypeList("article")
            .title("All Posts")
            .defaultOrdering([{ field: "_updatedAt", direction: "desc" }])
        ),

      S.listItem()
        .id("draft-articles")
        .title("Drafts")
        .icon(EditIcon)
        .child(
          S.documentList()
            .title("Drafts")
            .filter('_type == "article" && _id in path("drafts.**") && coalesce(status, "draft") == "draft"')
            .defaultOrdering([{ field: "_updatedAt", direction: "desc" }])
        ),

      S.listItem()
        .id("review-articles")
        .title("Ready for Review")
        .icon(CheckmarkCircleIcon)
        .child(
          S.documentList()
            .title("Ready for Review")
            .filter('_type == "article" && status == "in_review"')
            .defaultOrdering([{ field: "_updatedAt", direction: "desc" }])
        ),

      S.listItem()
        .id("scheduled-articles")
        .title("Scheduled")
        .icon(ClockIcon)
        .child(
          S.documentList()
            .title("Scheduled")
            .filter('_type == "article" && status == "scheduled"')
            .defaultOrdering([{ field: "published_at", direction: "asc" }])
        ),

      S.listItem()
        .id("archived-articles")
        .title("Archived")
        .icon(ArchiveIcon)
        .child(
          S.documentList()
            .title("Archived Posts")
            .filter('_type == "article" && status == "archived"')
            .defaultOrdering([{ field: "_updatedAt", direction: "desc" }])
        ),

      S.divider(),

      S.listItem()
        .id("breaking-tickers")
        .title("Breaking News Alerts")
        .icon(BoltIcon)
        .child(
          S.documentTypeList("breakingTicker")
            .title("Breaking News Alerts")
            .defaultOrdering([{ field: "_updatedAt", direction: "desc" }])
        ),

      S.listItem()
        .id("pages")
        .title("Pages (Info & Policies)")
        .icon(DocumentIcon)
        .child(
          S.documentTypeList("page")
            .title("Pages")
            .defaultOrdering([{ field: "title_hi", direction: "asc" }])
        ),

      S.divider(),

      S.listItem()
        .id("categories")
        .title("Categories")
        .icon(TagIcon)
        .child(
          S.documentList()
            .title("Categories")
            .schemaType("categoryOrRegion")
            .filter('_type == "categoryOrRegion" && kind == "category"')
            .initialValueTemplates([
              S.initialValueTemplateItem("category-term"),
            ])
            .defaultOrdering([{ field: "display_order", direction: "asc" }])
        ),

      S.listItem()
        .id("regions")
        .title("States & Cities")
        .icon(EarthGlobeIcon)
        .child(
          S.documentList()
            .title("States & Cities")
            .schemaType("categoryOrRegion")
            .filter('_type == "categoryOrRegion" && kind == "region"')
            .initialValueTemplates([
              S.initialValueTemplateItem("region-term"),
            ])
            .defaultOrdering([{ field: "display_order", direction: "asc" }])
        ),

      S.listItem()
        .id("authors")
        .title("Authors")
        .icon(UsersIcon)
        .child(S.documentTypeList("author").title("Authors")),

      S.listItem()
        .id("redirects")
        .title("URL Redirects")
        .icon(LinkIcon)
        .child(S.documentTypeList("redirect").title("URL Redirects")),
    ]);
