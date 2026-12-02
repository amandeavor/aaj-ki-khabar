import type { SchemaTypeDefinition } from "sanity";
import { adSlot } from "./adSlot";
import { article } from "./article";
import { author } from "./author";
import { breakingTicker } from "./breakingTicker";
import { categoryOrRegion } from "./categoryOrRegion";
import { liveUpdate } from "./liveUpdate";
import { tag } from "./tag";

export const schemaTypes: SchemaTypeDefinition[] = [
  article,
  liveUpdate,
  breakingTicker,
  categoryOrRegion,
  author,
  adSlot,
  tag,
];
