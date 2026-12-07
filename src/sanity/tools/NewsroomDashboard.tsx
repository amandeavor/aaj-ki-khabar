"use client";

import { AddIcon } from "@sanity/icons/Add";
import { BoltIcon } from "@sanity/icons/Bolt";
import { ControlsIcon } from "@sanity/icons/Controls";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { EditIcon } from "@sanity/icons/Edit";
import { LaunchIcon } from "@sanity/icons/Launch";
import { PublishIcon } from "@sanity/icons/Publish";
import { RefreshIcon } from "@sanity/icons/Refresh";
import { TrashIcon } from "@sanity/icons/Trash";
import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Flex,
  Grid,
  Heading,
  Spinner,
  Stack,
  Text,
} from "@sanity/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { useClient } from "sanity";
import { useRouter } from "sanity/router";
import { seedRealDecemberNews } from "../lib/seedRealNews";
import { ensureStarterTaxonomy } from "../lib/seedTaxonomy";

interface DashboardArticle {
  _id: string;
  title_hi?: string;
  slug?: string;
  categorySlug?: string;
  status?: string;
  _updatedAt: string;
  categoryName?: string;
  regionName?: string;
  is_breaking?: boolean;
}

interface DashboardTicker {
  _id: string;
  text_hi?: string;
  is_breaking?: boolean;
}

interface DashboardState {
  loading: boolean;
  publishedCount: number;
  draftCount: number;
  categoryCount: number;
  regionCount: number;
  authorCount: number;
  articles: DashboardArticle[];
  tickers: DashboardTicker[];
  error: string | null;
}

const INITIAL_STATE: DashboardState = {
  loading: true,
  publishedCount: 0,
  draftCount: 0,
  categoryCount: 0,
  regionCount: 0,
  authorCount: 0,
  articles: [],
  tickers: [],
  error: null,
};

async function revalidateSite() {
  try {
    await fetch("/api/studio/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
  } catch {
    // Safe fallback
  }
}

export function NewsroomDashboard() {
  const client = useClient({ apiVersion: "2026-02-01" });
  const router = useRouter();
  const [state, setState] = useState<DashboardState>(INITIAL_STATE);
  const [seeding, setSeeding] = useState(false);
  const [seedingNews, setSeedingNews] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<"all" | "published" | "draft">("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const autoSeededRef = useRef(false);

  const loadOverview = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await client.fetch<{
        publishedCount: number;
        draftCount: number;
        categoryCount: number;
        regionCount: number;
        authorCount: number;
        articles: DashboardArticle[];
        tickers: DashboardTicker[];
      }>(/* groq */ `{
        "publishedCount": count(*[_type == "article" && !(_id in path("drafts.**")) && status != "archived"]),
        "draftCount": count(*[_type == "article" && (_id in path("drafts.**") || status == "archived")]),
        "categoryCount": count(*[_type == "categoryOrRegion" && kind == "category" && !(_id in path("drafts.**"))]),
        "regionCount": count(*[_type == "categoryOrRegion" && kind == "region" && !(_id in path("drafts.**"))]),
        "authorCount": count(*[_type == "author" && !(_id in path("drafts.**"))]),
        "articles": *[_type == "article"] | order(_updatedAt desc)[0...40] {
          _id,
          title_hi,
          "slug": slug_en.current,
          "categorySlug": coalesce(category_id->slug_en.current, "india"),
          status,
          _updatedAt,
          is_breaking,
          "categoryName": category_id->name_hi,
          "regionName": region_id->name_hi
        },
        "tickers": *[_type == "breakingTicker"] | order(_updatedAt desc)[0...5] {
          _id,
          text_hi,
          is_breaking
        }
      }`);

      setState({
        loading: false,
        publishedCount: data?.publishedCount ?? 0,
        draftCount: data?.draftCount ?? 0,
        categoryCount: data?.categoryCount ?? 0,
        regionCount: data?.regionCount ?? 0,
        authorCount: data?.authorCount ?? 0,
        articles: data?.articles ?? [],
        tickers: data?.tickers ?? [],
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error:
          err instanceof Error
            ? err.message
            : "Could not load dashboard. Please refresh the page.",
      }));
    }
  }, [client]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleSeedStarterData = useCallback(
    async (isAuto = false) => {
      setSeeding(true);
      if (!isAuto) {
        setStatusMessage(null);
      }
      try {
        const result = await ensureStarterTaxonomy(client, { force: !isAuto });
        if (result.error) {
          setStatusMessage(`Setup error: ${result.error}`);
        } else if (result.createdCount > 0) {
          setStatusMessage(
            `Ready! Added ${result.createdCount} starter categories, states, and default desk author.`
          );
        } else if (!isAuto) {
          setStatusMessage("All starter categories, states, and authors already exist.");
        }
        await loadOverview();
      } catch (err) {
        setStatusMessage(
          err instanceof Error
            ? `Setup error: ${err.message}`
            : "Setup failed. Please check your login permissions."
        );
      } finally {
        setSeeding(false);
      }
    },
    [client, loadOverview]
  );

  async function handlePublishRealNews() {
    setSeedingNews(true);
    setStatusMessage(null);
    try {
      const result = await seedRealDecemberNews(client);
      await revalidateSite();
      setStatusMessage(
        `Done! Published ${result.totalStories} real December news stories across all categories & states.`
      );
      await loadOverview();
    } catch (err) {
      setStatusMessage(
        err instanceof Error
          ? `Could not publish starter news: ${err.message}`
          : "Could not publish starter news."
      );
    } finally {
      setSeedingNews(false);
    }
  }

  async function handleDeleteDocument(docId: string, label: string) {
    const cleanId = docId.replace(/^drafts\./, "");
    setDeletingId(docId);
    setStatusMessage(null);
    try {
      await Promise.all([
        client.delete(cleanId).catch(() => null),
        client.delete(`drafts.${cleanId}`).catch(() => null),
      ]);
      await revalidateSite();
      setConfirmDeleteId(null);
      setStatusMessage(`Deleted "${label}".`);
      await loadOverview();
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? `Delete failed: ${err.message}` : "Could not delete item."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const needsSetup =
    !state.loading &&
    !state.error &&
    (state.categoryCount === 0 || state.regionCount === 0 || state.authorCount === 0);

  useEffect(() => {
    if (needsSetup && !autoSeededRef.current && !seeding) {
      autoSeededRef.current = true;
      void handleSeedStarterData(true);
    }
  }, [handleSeedStarterData, needsSetup, seeding]);

  // Deduplicate published + draft versions by clean ID so the list stays clean
  const dedupedArticles = (() => {
    const map = new Map<string, DashboardArticle>();
    for (const item of state.articles) {
      const cleanId = item._id.replace(/^drafts\./, "");
      const existing = map.get(cleanId);
      if (!existing || item._id.startsWith("drafts.")) {
        map.set(cleanId, item);
      }
    }
    return Array.from(map.values());
  })();

  const visibleArticles = dedupedArticles.filter((art) => {
    const isDraft = art._id.startsWith("drafts.") || art.status === "archived";
    if (filterTab === "published") return !isDraft;
    if (filterTab === "draft") return isDraft;
    return true;
  });

  return (
    <Box padding={[4, 5, 6]}>
      <Container width={3}>
        <Stack gap={[4, 5]}>
          <Flex
            align={["flex-start", "center"]}
            direction={["column", "row"]}
            justify="space-between"
            gap={4}
          >
            <Stack gap={2}>
              <Heading size={3}>Taaza Samachar — Newsroom</Heading>
              <Text muted size={2}>
                Create, edit, publish, or delete news posts and customize the homepage layout.
              </Text>
            </Stack>

            <Flex gap={2} wrap="wrap">
              <Button
                as="a"
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                mode="ghost"
                iconRight={LaunchIcon}
                text="View Website"
              />
              <Button
                mode="ghost"
                tone="positive"
                icon={PublishIcon}
                disabled={seedingNews}
                text={seedingNews ? "Publishing News…" : "Load Real News (Dec 2026)"}
                onClick={() => void handlePublishRealNews()}
              />
              <Button
                tone="primary"
                icon={AddIcon}
                text="New Post"
                onClick={() => router.navigateIntent("create", { type: "article" })}
              />
            </Flex>
          </Flex>

          {needsSetup ? (
            <Card tone="caution" padding={4} radius={2} border>
              <Flex
                align={["flex-start", "center"]}
                direction={["column", "row"]}
                justify="space-between"
                gap={4}
              >
                <Stack gap={2}>
                  <Text weight="semibold" size={2}>
                    First-time setup: Add default Categories, States & Desk Author
                  </Text>
                  <Text muted size={1}>
                    Click once to create standard news categories, Indian states, and a default desk author.
                  </Text>
                </Stack>
                <Button
                  tone="primary"
                  disabled={seeding}
                  text={seeding ? "Adding…" : "Add Starter Taxonomy"}
                  onClick={() => void handleSeedStarterData(false)}
                />
              </Flex>
            </Card>
          ) : null}

          {statusMessage ? (
            <Card tone="positive" padding={3} radius={2} border>
              <Text size={1}>{statusMessage}</Text>
            </Card>
          ) : null}

          {state.error ? (
            <Card tone="critical" padding={3} radius={2} border>
              <Text size={1}>{state.error}</Text>
            </Card>
          ) : null}

          <Grid gridTemplateColumns={[1, 1, 3]} gap={4}>
            <Card padding={4} radius={2} border shadow={1}>
              <Stack gap={4}>
                <Stack gap={2}>
                  <Heading size={1}>Write New Post</Heading>
                  <Text muted size={1}>
                    Add a headline, photo, and story, then click Publish to go live immediately.
                  </Text>
                </Stack>
                <Box>
                  <Button
                    tone="primary"
                    icon={AddIcon}
                    text="Create Post"
                    onClick={() => router.navigateIntent("create", { type: "article" })}
                  />
                </Box>
              </Stack>
            </Card>

            <Card padding={4} radius={2} border shadow={1}>
              <Stack gap={4}>
                <Stack gap={2}>
                  <Heading size={1}>Homepage Layout</Heading>
                  <Text muted size={1}>
                    Show or hide homepage sections, pin the lead story, or update contact details.
                  </Text>
                </Stack>
                <Box>
                  <Button
                    mode="ghost"
                    icon={ControlsIcon}
                    text="Customize Layout"
                    onClick={() =>
                      router.navigateIntent("edit", {
                        id: "siteSettings",
                        type: "siteSettings",
                      })
                    }
                  />
                </Box>
              </Stack>
            </Card>

            <Card padding={4} radius={2} border shadow={1}>
              <Stack gap={4}>
                <Stack gap={2}>
                  <Heading size={1}>Breaking News Bar</Heading>
                  <Text muted size={1}>
                    Post an urgent headline ticker at the top of the website, or manage active tickers.
                  </Text>
                </Stack>
                <Flex gap={2} wrap="wrap">
                  <Button
                    mode="ghost"
                    icon={BoltIcon}
                    text="New Ticker"
                    onClick={() =>
                      router.navigateIntent("create", { type: "breakingTicker" })
                    }
                  />
                  <Button
                    mode="bleed"
                    text="Manage Tickers"
                    onClick={() =>
                      router.navigateUrl({ path: "/studio/content/breaking-tickers" })
                    }
                  />
                </Flex>
              </Stack>
            </Card>
          </Grid>

          {state.tickers.length > 0 ? (
            <Card radius={2} border>
              <Box
                padding={4}
                style={{ borderBottom: "1px solid var(--card-border-color)" }}
              >
                <Flex align="center" justify="space-between" gap={3}>
                  <Heading size={1}>Breaking News Bar Items</Heading>
                  <Button
                    mode="ghost"
                    icon={AddIcon}
                    text="Add Ticker"
                    onClick={() =>
                      router.navigateIntent("create", { type: "breakingTicker" })
                    }
                  />
                </Flex>
              </Box>
              <Stack gap={0}>
                {state.tickers.map((ticker, idx) => {
                  const cleanId = ticker._id.replace(/^drafts\./, "");
                  const isConfirming = confirmDeleteId === ticker._id;
                  const isBusy = deletingId === ticker._id;
                  const isLast = idx === state.tickers.length - 1;
                  return (
                    <Box
                      key={ticker._id}
                      paddingX={4}
                      paddingY={3}
                      style={
                        isLast
                          ? undefined
                          : { borderBottom: "1px solid var(--card-border-color)" }
                      }
                    >
                      <Flex align="center" justify="space-between" gap={3} wrap="wrap">
                        <Flex align="center" gap={2} style={{ minWidth: 0, flex: 1 }}>
                          <Badge tone={ticker.is_breaking ? "critical" : "default"}>
                            {ticker.is_breaking ? "Active" : "Paused"}
                          </Badge>
                          <Text size={2} textOverflow="ellipsis">
                            {ticker.text_hi || "Untitled Ticker"}
                          </Text>
                        </Flex>
                        <Flex align="center" gap={2}>
                          <Button
                            mode="ghost"
                            icon={EditIcon}
                            text="Edit"
                            onClick={() =>
                              router.navigateIntent("edit", {
                                id: cleanId,
                                type: "breakingTicker",
                              })
                            }
                          />
                          {isConfirming ? (
                            <>
                              <Button
                                tone="critical"
                                disabled={isBusy}
                                text={isBusy ? "Deleting…" : "Confirm"}
                                onClick={() =>
                                  void handleDeleteDocument(
                                    ticker._id,
                                    ticker.text_hi || "Ticker"
                                  )
                                }
                              />
                              <Button
                                mode="ghost"
                                text="Cancel"
                                onClick={() => setConfirmDeleteId(null)}
                              />
                            </>
                          ) : (
                            <Button
                              mode="ghost"
                              tone="critical"
                              icon={TrashIcon}
                              text="Delete"
                              onClick={() => setConfirmDeleteId(ticker._id)}
                            />
                          )}
                        </Flex>
                      </Flex>
                    </Box>
                  );
                })}
              </Stack>
            </Card>
          ) : null}

          <Card radius={2} border>
            <Box
              padding={4}
              style={{ borderBottom: "1px solid var(--card-border-color)" }}
            >
              <Flex align="center" justify="space-between" gap={3} wrap="wrap">
                <Flex align="center" gap={3} wrap="wrap">
                  <Heading size={1}>Manage Posts</Heading>
                  {!state.loading ? (
                    <Flex gap={2}>
                      <Button
                        mode={filterTab === "all" ? "default" : "ghost"}
                        fontSize={1}
                        padding={2}
                        text={`All (${dedupedArticles.length})`}
                        onClick={() => setFilterTab("all")}
                      />
                      <Button
                        mode={filterTab === "published" ? "default" : "ghost"}
                        tone="positive"
                        fontSize={1}
                        padding={2}
                        text={`Published (${state.publishedCount})`}
                        onClick={() => setFilterTab("published")}
                      />
                      <Button
                        mode={filterTab === "draft" ? "default" : "ghost"}
                        tone="caution"
                        fontSize={1}
                        padding={2}
                        text={`Drafts / Hidden (${state.draftCount})`}
                        onClick={() => setFilterTab("draft")}
                      />
                    </Flex>
                  ) : null}
                </Flex>

                <Flex gap={2}>
                  <Button
                    mode="bleed"
                    icon={RefreshIcon}
                    title="Refresh"
                    onClick={() => void loadOverview()}
                  />
                  <Button
                    mode="ghost"
                    icon={DocumentsIcon}
                    text="All Posts Folder"
                    onClick={() =>
                      router.navigateUrl({ path: "/studio/content/all-articles" })
                    }
                  />
                </Flex>
              </Flex>
            </Box>

            {state.loading ? (
              <Flex align="center" justify="center" padding={5} gap={3}>
                <Spinner />
                <Text muted size={1}>
                  Loading posts…
                </Text>
              </Flex>
            ) : visibleArticles.length === 0 ? (
              <Box padding={5}>
                <Text muted size={2}>
                  No posts match this filter yet. Click &ldquo;New Post&rdquo; or &ldquo;Load Real News (Dec 2026)&rdquo; above.
                </Text>
              </Box>
            ) : (
              <Stack gap={0}>
                {visibleArticles.map((art, idx) => {
                  const isDraftDoc = art._id.startsWith("drafts.");
                  const isArchived = art.status === "archived";
                  const cleanId = art._id.replace(/^drafts\./, "");
                  const isConfirming = confirmDeleteId === art._id;
                  const isBusy = deletingId === art._id;
                  const isLast = idx === visibleArticles.length - 1;
                  const liveHref = art.slug
                    ? `/${art.categorySlug || "india"}/${art.slug}`
                    : null;

                  return (
                    <Box
                      key={art._id}
                      paddingX={4}
                      paddingY={3}
                      style={
                        isLast
                          ? undefined
                          : { borderBottom: "1px solid var(--card-border-color)" }
                      }
                    >
                      <Flex
                        align={["flex-start", "center"]}
                        direction={["column", "row"]}
                        justify="space-between"
                        gap={3}
                      >
                        <Stack gap={2} style={{ minWidth: 0, flex: 1 }}>
                          <Text weight="semibold" size={2} textOverflow="ellipsis">
                            {art.title_hi || "Untitled Draft"}
                          </Text>
                          <Flex align="center" gap={2} wrap="wrap">
                            <Text muted size={1}>
                              {art.categoryName ?? "General"}
                              {art.regionName ? ` • ${art.regionName}` : ""}
                            </Text>
                            <Badge
                              tone={
                                isArchived
                                  ? "default"
                                  : isDraftDoc
                                    ? "caution"
                                    : "positive"
                              }
                            >
                              {isArchived
                                ? "Archived"
                                : isDraftDoc
                                  ? "Draft"
                                  : "Published"}
                            </Badge>
                            {art.is_breaking ? (
                              <Badge tone="critical">Breaking</Badge>
                            ) : null}
                          </Flex>
                        </Stack>

                        <Flex align="center" gap={2} wrap="wrap">
                          {!isDraftDoc && !isArchived && liveHref ? (
                            <Button
                              as="a"
                              href={liveHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              mode="bleed"
                              iconRight={LaunchIcon}
                              text="View"
                            />
                          ) : null}

                          <Button
                            mode="ghost"
                            icon={EditIcon}
                            text="Edit"
                            onClick={() =>
                              router.navigateIntent("edit", {
                                id: cleanId,
                                type: "article",
                              })
                            }
                          />

                          {isConfirming ? (
                            <>
                              <Button
                                tone="critical"
                                disabled={isBusy}
                                text={isBusy ? "Deleting…" : "Yes, Delete"}
                                onClick={() =>
                                  void handleDeleteDocument(
                                    art._id,
                                    art.title_hi || "Post"
                                  )
                                }
                              />
                              <Button
                                mode="ghost"
                                text="Cancel"
                                onClick={() => setConfirmDeleteId(null)}
                              />
                            </>
                          ) : (
                            <Button
                              mode="ghost"
                              tone="critical"
                              icon={TrashIcon}
                              text="Delete"
                              onClick={() => setConfirmDeleteId(art._id)}
                            />
                          )}
                        </Flex>
                      </Flex>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Card>
        </Stack>
      </Container>
    </Box>
  );
}
