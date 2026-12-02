import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import {
  sanityDataset,
  sanityProjectId,
} from "./src/lib/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";

export default defineConfig({
  name: "aaj-ki-khabar-studio",
  title: "आज की खबर — संपादकीय CMS",
  basePath: "/studio",
  projectId: sanityProjectId || "demo-project",
  dataset: sanityDataset || "production",
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
});
