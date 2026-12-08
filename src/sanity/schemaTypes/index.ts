import type { SchemaTypeDefinition } from "sanity";
import { article } from "./article";
import { author } from "./author";
import { breakingTicker } from "./breakingTicker";
import { categoryOrRegion } from "./categoryOrRegion";
import { page } from "./page";
import { redirect } from "./redirect";
import { siteSettings } from "./siteSettings";
import { tag } from "./tag";

export const schemaTypes: SchemaTypeDefinition[] = [
  article,
  siteSettings,
  breakingTicker,
  page,
  categoryOrRegion,
  author,
  redirect,
  tag,
];
