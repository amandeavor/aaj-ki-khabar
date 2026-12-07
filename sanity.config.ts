import { HomeIcon } from "@sanity/icons/Home";
import { defineConfig, defineSingleton } from "sanity";
import { structureTool } from "sanity/structure";
import {
  sanityDataset,
  sanityProjectId,
} from "./src/lib/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { resolveStudioDocumentActions } from "./src/sanity/lib/documentActions";
import { structure } from "./src/sanity/structure";
import { NewsroomDashboard } from "./src/sanity/tools/NewsroomDashboard";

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
  ],
  tools: (prev) => [
    {
      name: "dashboard",
      title: "Dashboard",
      icon: HomeIcon,
      component: NewsroomDashboard,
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
        title: "Homepage Layout & Site Settings",
      }),
    ],
  },
  schema: {
    types: schemaTypes,
  },
});
