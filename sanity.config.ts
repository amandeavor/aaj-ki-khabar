import { BoltIcon } from "@sanity/icons/Bolt";
import { ChartUpwardIcon } from "@sanity/icons/ChartUpward";
import { HomeIcon } from "@sanity/icons/Home";
import { defineConfig, defineSingleton } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import {
  sanityDataset,
  sanityProjectId,
} from "./src/lib/sanity/env";
import { resolveStudioDocumentActions } from "./src/sanity/lib/documentActions";
import { resolve } from "./src/sanity/presentation/resolve";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";
import { BreakingNewsTool } from "./src/sanity/tools/BreakingNewsTool";
import { NewsroomDashboard } from "./src/sanity/tools/NewsroomDashboard";
import { ViewsAnalyticsTool } from "./src/sanity/tools/ViewsAnalyticsTool";

export default defineConfig({
  name: "taaza-samachar-studio",
  title: "Taaza Samachar — CMS",
  basePath: "/studio",
  projectId: sanityProjectId || "demo-project",
  dataset: sanityDataset || "production",
  releases: {
    enabled: false,
  },
  scheduledDrafts: {
    enabled: false,
  },
  plugins: [
    structureTool({
      name: "content",
      title: "Posts & Layout",
      structure,
    }),
    presentationTool({
      name: "presentation",
      title: "Preview",
      resolve,
      previewUrl: {
        previewMode: {
          enable: "/api/draft-mode/enable",
        },
      },
    }),
  ],
  tools: (prev) => [
    {
      name: "dashboard",
      title: "Dashboard",
      icon: HomeIcon,
      component: NewsroomDashboard,
    },
    {
      name: "breaking-news",
      title: "Breaking News",
      icon: BoltIcon,
      component: BreakingNewsTool,
    },
    {
      name: "views-analytics",
      title: "Views & Locations",
      icon: ChartUpwardIcon,
      component: ViewsAnalyticsTool,
    },
    ...prev,
  ],
  document: {
    actions: resolveStudioDocumentActions,
    newDocumentOptions: (prev) =>
      prev.filter((item) => item.templateId !== "tag"),
    singletons: [
      defineSingleton({
        documentId: "siteSettings",
        schemaType: "siteSettings",
        title: "Homepage, Menus & Site Settings",
      }),
    ],
  },
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev,
      {
        id: "category-term",
        title: "Category",
        schemaType: "categoryOrRegion",
        value: {
          kind: "category",
        },
      },
      {
        id: "region-term",
        title: "State / Region",
        schemaType: "categoryOrRegion",
        value: {
          kind: "region",
        },
      },
    ],
  },
});
