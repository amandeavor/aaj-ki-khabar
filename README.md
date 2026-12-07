# ताज़ा समाचार · Taaza Samachar

A Hindi news site built with Next.js and Sanity. Without a Sanity project ID, it serves sample articles so the site can be previewed locally.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

The Next.js preview runs at http://localhost:3000. To preview the Cloudflare build in the Workers runtime, run `npm run preview`. Wrangler serves it at http://localhost:8787 by default. To run Next.js directly on Node.js, run `npm run build:next` and then `npm start`.

## Deploy to Cloudflare Workers

OpenNext packages the app for Workers. The configuration uses Cloudflare Images, Workers KV for incremental caching, and SQLite Durable Objects for cache refresh and invalidation. This setup works with Workers Free. Wrangler automatically creates the KV namespace during deployment, and the cache fills as readers request pages.

1. Sign in with `npx wrangler login`.
2. Set the environment values below before building. Use your production domain for `NEXT_PUBLIC_SITE_URL` and configure Sanity before serving public traffic.
3. Run `npm run deploy` from the repository root. Add the custom domain in the Worker's **Settings → Domains & Routes** after checking the `workers.dev` URL. If the CMS is configured, add the site's origin to the Sanity project's CORS origins with credentials enabled for Studio.

For Git-based deployment, connect this repository to **Cloudflare Workers Builds**. Under **Settings → Build**, set the production branch to `main` and use the repository root as the build directory.

| Setting | Command |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

The build log should show `OpenNext build complete.` after the Next.js route table. If deploy reports a missing compiled OpenNext config, check that the build ran `npm run build` from the repository root and that the build log includes the OpenNext packaging step. Leave preview deployments off unless they have their own cache configuration.

### Environment values

| Where to set it | Values |
| --- | --- |
| Build variables | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION` |
| Build and Worker secrets, if required by Sanity | `SANITY_API_READ_TOKEN` with read-only dataset access |
| Worker secret, if using the publish webhook | `REVALIDATE_SECRET` |
| Optional Worker settings for a separate CDN cache rule | `CLOUDFLARE_ZONE_ID` and the secret `CLOUDFLARE_API_TOKEN` scoped to cache purges for that zone |

Use `.env.local` for local Next.js and local build values, and `.dev.vars` for local Wrangler runtime secrets. In Workers Builds, set build-time values under **Build variables and secrets**, and runtime values under **Variables and Secrets**. Keep credentials in those settings or use `npx wrangler secret put <NAME>`.

The existing `POST /api/revalidate` endpoint expects an HMAC-SHA256 signature of the raw request body, in hex, in the `X-Webhook-Signature` header. Configure the publishing integration to match this contract when enabling the webhook.

After deployment, check the homepage, an article, search, `/news-sitemap.xml`, and `/studio`. Once the CMS is connected, check that publishing a change refreshes the site.
