import {
  defineLocations,
  type PresentationPluginOptions,
} from "sanity/presentation";

export const resolve: PresentationPluginOptions["resolve"] = {
  locations: {
    article: defineLocations({
      select: {
        title: "title_hi",
        slug: "slug_en.current",
        sectionSlug: "section_slug",
        categorySlug: "category_id.slug_en.current",
      },
      resolve: (doc) => {
        const section = doc?.sectionSlug || doc?.categorySlug || "india";
        const slug = doc?.slug;
        return {
          locations: slug
            ? [
                {
                  title: doc?.title || "Article",
                  href: `/${section}/${slug}`,
                },
                {
                  title: "Homepage",
                  href: "/",
                },
              ]
            : [{ title: "Homepage", href: "/" }],
        };
      },
    }),
    page: defineLocations({
      select: {
        title: "title_hi",
        slug: "slug_en.current",
      },
      resolve: (doc) => ({
        locations: doc?.slug
          ? [{ title: doc.title || "Page", href: `/${doc.slug}` }]
          : [],
      }),
    }),
    siteSettings: defineLocations({
      select: {
        title: "site_title_hi",
      },
      resolve: () => ({
        locations: [{ title: "Homepage", href: "/" }],
      }),
    }),
    categoryOrRegion: defineLocations({
      select: {
        title: "name_hi",
        slug: "slug_en.current",
        kind: "kind",
      },
      resolve: (doc) => {
        if (!doc?.slug) return { locations: [] };
        const href =
          doc.kind === "region" ? `/state/${doc.slug}` : `/category/${doc.slug}`;
        return {
          locations: [{ title: doc.title || "Archive", href }],
        };
      },
    }),
    author: defineLocations({
      select: {
        title: "name_hi",
        slug: "slug.current",
      },
      resolve: (doc) => ({
        locations: doc?.slug
          ? [{ title: doc.title || "Author", href: `/author/${doc.slug}` }]
          : [],
      }),
    }),
  },
};
