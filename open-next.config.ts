import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

// Wrangler provisions the namespace during deploy. Fill it on requests so
// OpenNext does not try to upload cache entries before the namespace exists.
const incrementalCache = {
  name: "kv-on-demand",
  get: kvIncrementalCache.get.bind(kvIncrementalCache),
  set: kvIncrementalCache.set.bind(kvIncrementalCache),
  delete: kvIncrementalCache.delete.bind(kvIncrementalCache),
};

const openNextConfig = {
  ...defineCloudflareConfig({
    incrementalCache,
    queue: doQueue,
    tagCache: doShardedTagCache({ baseShardSize: 4 }),
  }),
  buildCommand: "npm run build:next",
};

export default openNextConfig;
