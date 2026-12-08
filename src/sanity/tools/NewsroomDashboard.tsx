"use client";

import { AddIcon } from "@sanity/icons/Add";
import { ArchiveIcon } from "@sanity/icons/Archive";
import { BoltIcon } from "@sanity/icons/Bolt";
import { ControlsIcon } from "@sanity/icons/Controls";
import { DocumentIcon } from "@sanity/icons/Document";
import { DocumentsIcon } from "@sanity/icons/Documents";
import { EditIcon } from "@sanity/icons/Edit";
import { EyeOpenIcon } from "@sanity/icons/EyeOpen";
import { LaunchIcon } from "@sanity/icons/Launch";
import { RefreshIcon } from "@sanity/icons/Refresh";
import { RestoreIcon } from "@sanity/icons/Restore";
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
  TextInput,
} from "@sanity/ui";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useClient, useCurrentUser } from "sanity";
import { useRouter } from "sanity/router";

interface DashboardArticle {
  _id: string;
  title_hi?: string;
  slug?: string;
  section_slug?: string;
  categorySlug?: string;
  status?: string;
  published_at?: string;
  _updatedAt: string;
  categoryName?: string;
  regionName?: string;
}

interface MergedArticleRow {
  cleanId: string;
  title_hi: string;
  slug?: string;
  sectionSlug: string;
  categoryName?: string;
  regionName?: string;
  hasPublished: boolean;
  hasDraft: boolean;
  workflowState:
    | "live"
    | "live_with_edits"
    | "draft"
    | "in_review"
    | "scheduled"
    | "archived";
  updatedAt: string;
  publishedAt?: string;
}

interface ActiveTicker {
  _id: string;
  text_hi?: string;
  linked_title?: string;
  expires_at?: string;
  status?: string;
  is_breaking?: boolean;
}

type FilterTab = "all" | "draft" | "in_review" | "scheduled" | "live" | "archived";

const DASHBOARD_OVERVIEW_QUERY = /* groq */ `{
  "articles": *[_type == "article"] | order(_updatedAt desc)[0...100] {
    _id,
    title_hi,
    "slug": slug_en.current,
    section_slug,
    "categorySlug": coalesce(category_id->slug_en.current, "india"),
    status,
    published_at,
    _updatedAt,
    "categoryName": category_id->name_hi,
    "regionName": region_id->name_hi
  },
  "tickers": *[_type == "breakingTicker" && !(_id in path("drafts.**")) && (status == "active" || is_breaking == true) && (!defined(expires_at) || expires_at > now())] | order(_updatedAt desc)[0...1] {
    _id,
    text_hi,
    "linked_title": linked_article_id->title_hi,
    expires_at,
    status,
    is_breaking
  },
  "pageCount": count(*[_type == "page" && !(_id in path("drafts.**"))])
}`;

export function NewsroomDashboard() {
  const client = useClient({ apiVersion: "2026-02-01" });
  const currentUser = useCurrentUser();
  const router = useRouter();
  const isAdmin = Boolean(
    currentUser?.roles?.some((role) => role.name === "administrator")
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    tone: "positive" | "critical";
    text: string;
  } | null>(null);

  const [rawArticles, setRawArticles] = useState<DashboardArticle[]>([]);
  const [activeTicker, setActiveTicker] = useState<ActiveTicker | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [loadedAtMs, setLoadedAtMs] = useState(0);

  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchAndApply = useCallback(async () => {
    const data = await client.fetch<{
      articles: DashboardArticle[];
      tickers: ActiveTicker[];
      pageCount: number;
    }>(DASHBOARD_OVERVIEW_QUERY);

    setRawArticles(data?.articles ?? []);
    setActiveTicker(data?.tickers?.[0] ?? null);
    setPageCount(data?.pageCount ?? 0);
    setLoadedAtMs(Date.now());
  }, [client]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchAndApply();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load dashboard. Please refresh the page."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchAndApply]);

  useEffect(() => {
    let active = true;
    void client
      .fetch<{
        articles: DashboardArticle[];
        tickers: ActiveTicker[];
        pageCount: number;
      }>(DASHBOARD_OVERVIEW_QUERY)
      .then((data) => {
        if (!active) return;
        setRawArticles(data?.articles ?? []);
        setActiveTicker(data?.tickers?.[0] ?? null);
        setPageCount(data?.pageCount ?? 0);
        setLoadedAtMs(Date.now());
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not load dashboard. Please refresh the page."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client]);

  // Merge published + draft pair into a single row per post
  const mergedRows = useMemo<MergedArticleRow[]>(() => {
    const groups = new Map<
      string,
      { draft?: DashboardArticle; published?: DashboardArticle }
    >();

    for (const item of rawArticles) {
      const cleanId = item._id.replace(/^drafts\./, "");
      const entry = groups.get(cleanId) ?? {};
      if (item._id.startsWith("drafts.")) {
        entry.draft = item;
      } else {
        entry.published = item;
      }
      groups.set(cleanId, entry);
    }

    const rows: MergedArticleRow[] = [];

    for (const [cleanId, { draft, published }] of groups.entries()) {
      const primary = draft ?? published!;
      const pubStatus = published?.status || "published";
      const isLivePublished =
        Boolean(published) &&
        pubStatus === "published" &&
        (!published?.published_at ||
          new Date(published.published_at).getTime() <= loadedAtMs);

      let workflowState: MergedArticleRow["workflowState"] = "draft";
      if (primary.status === "archived" && !isLivePublished) {
        workflowState = "archived";
      } else if (isLivePublished && draft) {
        workflowState = "live_with_edits";
      } else if (isLivePublished) {
        workflowState = "live";
      } else if (primary.status === "in_review") {
        workflowState = "in_review";
      } else if (primary.status === "scheduled") {
        workflowState = "scheduled";
      } else {
        workflowState = "draft";
      }

      rows.push({
        cleanId,
        title_hi: primary.title_hi || "Untitled Draft",
        slug: published?.slug || draft?.slug,
        sectionSlug:
          published?.section_slug ||
          draft?.section_slug ||
          primary.categorySlug ||
          "india",
        categoryName: primary.categoryName,
        regionName: primary.regionName,
        hasPublished: Boolean(published),
        hasDraft: Boolean(draft),
        workflowState,
        updatedAt: primary._updatedAt,
        publishedAt: published?.published_at || draft?.published_at,
      });
    }

    return rows.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [loadedAtMs, rawArticles]);

  const counts = useMemo(() => {
    const summary = {
      all: mergedRows.length,
      draft: 0,
      in_review: 0,
      scheduled: 0,
      live: 0,
      archived: 0,
    };
    for (const r of mergedRows) {
      if (r.workflowState === "live" || r.workflowState === "live_with_edits") {
        summary.live += 1;
      } else {
        summary[r.workflowState] += 1;
      }
    }
    return summary;
  }, [mergedRows]);

  const visibleRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return mergedRows.filter((row) => {
      if (filterTab === "live") {
        if (row.workflowState !== "live" && row.workflowState !== "live_with_edits") {
          return false;
        }
      } else if (filterTab !== "all" && row.workflowState !== filterTab) {
        return false;
      }

      if (!q) return true;
      return (
        row.title_hi.toLowerCase().includes(q) ||
        (row.slug?.toLowerCase().includes(q) ?? false) ||
        (row.categoryName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [filterTab, mergedRows, searchTerm]);

  async function handleArchive(row: MergedArticleRow) {
    setBusyId(row.cleanId);
    setStatusMessage(null);
    try {
      const existing = await client.getDocument(row.cleanId).catch(() => null);
      const draftDoc = await client
        .getDocument(`drafts.${row.cleanId}`)
        .catch(() => null);
      const base = (draftDoc ?? existing) as Record<string, unknown> | null;
      if (!base) {
        throw new Error("Could not find document to archive.");
      }

      const { _rev: _ignoredRev, ...rest } = base;
      void _ignoredRev;
      const archivedDraft = {
        ...rest,
        _id: `drafts.${row.cleanId}`,
        _type: "article",
        status: "archived",
        updated_at: new Date().toISOString(),
      };

      const tx = client.transaction().createOrReplace(archivedDraft as never);
      if (existing) {
        tx.delete(row.cleanId);
      }
      await tx.commit();

      setStatusMessage({
        tone: "positive",
        text: `Archived "${row.title_hi}". The public site updates automatically via webhook.`,
      });
      await loadOverview();
    } catch (err) {
      setStatusMessage({
        tone: "critical",
        text: err instanceof Error ? `Archive failed: ${err.message}` : "Archive failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRestore(row: MergedArticleRow) {
    setBusyId(row.cleanId);
    setStatusMessage(null);
    try {
      await client
        .patch(`drafts.${row.cleanId}`)
        .set({ status: "draft" })
        .commit();
      setStatusMessage({
        tone: "positive",
        text: `Restored "${row.title_hi}" to Drafts.`,
      });
      await loadOverview();
    } catch (err) {
      setStatusMessage({
        tone: "critical",
        text: err instanceof Error ? `Restore failed: ${err.message}` : "Restore failed.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handlePermanentDelete(row: MergedArticleRow) {
    setBusyId(row.cleanId);
    setStatusMessage(null);
    try {
      const tx = client.transaction();
      if (row.hasPublished) tx.delete(row.cleanId);
      if (row.hasDraft) tx.delete(`drafts.${row.cleanId}`);
      await tx.commit();

      setConfirmDeleteId(null);
      setStatusMessage({
        tone: "positive",
        text: `Permanently deleted "${row.title_hi}".`,
      });
      await loadOverview();
    } catch (err) {
      setStatusMessage({
        tone: "critical",
        text:
          err instanceof Error
            ? `Permanent delete failed: ${err.message}`
            : "Delete was rejected by Sanity permissions.",
      });
    } finally {
      setBusyId(null);
    }
  }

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
                Write and preview drafts, publish stories, manage the homepage, pages, menus, and breaking alerts.
              </Text>
            </Stack>

            <Flex gap={2} wrap="wrap">
              <Button
                mode="ghost"
                icon={EyeOpenIcon}
                text="Visual Preview"
                onClick={() => router.navigateUrl({ path: "/studio/presentation" })}
              />
              <Button
                as="a"
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                mode="ghost"
                iconRight={LaunchIcon}
                text="Live Website"
              />
              <Button
                tone="primary"
                icon={AddIcon}
                text="New Post"
                onClick={() => router.navigateIntent("create", { type: "article" })}
              />
            </Flex>
          </Flex>

          {statusMessage ? (
            <Card tone={statusMessage.tone} padding={3} radius={2} border>
              <Text size={1}>{statusMessage.text}</Text>
            </Card>
          ) : null}

          {error ? (
            <Card tone="critical" padding={3} radius={2} border>
              <Text size={1}>{error}</Text>
            </Card>
          ) : null}

          <Grid gridTemplateColumns={[1, 2, 4]} gap={4}>
            <Card padding={4} radius={2} border shadow={1}>
              <Stack gap={3}>
                <Heading size={1}>Write &amp; Preview</Heading>
                <Text muted size={1}>
                  Start a new draft story. Drafts stay private until published.
                </Text>
                <Box>
                  <Button
                    tone="primary"
                    icon={AddIcon}
                    text="Write New Post"
                    onClick={() => router.navigateIntent("create", { type: "article" })}
                  />
                </Box>
              </Stack>
            </Card>

            <Card padding={4} radius={2} border shadow={1}>
              <Stack gap={3}>
                <Heading size={1}>Homepage &amp; Menus</Heading>
                <Text muted size={1}>
                  Reorder sections, pin headlines, edit menus, logo &amp; SEO.
                </Text>
                <Box>
                  <Button
                    mode="ghost"
                    icon={ControlsIcon}
                    text="Edit Homepage"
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

            <Card
              padding={4}
              radius={2}
              border
              shadow={1}
              tone={activeTicker ? "critical" : "default"}
            >
              <Stack gap={3}>
                <Flex align="center" justify="space-between" gap={2}>
                  <Heading size={1}>Breaking News</Heading>
                  <Badge tone={activeTicker ? "critical" : "default"}>
                    {activeTicker ? "LIVE" : "OFF"}
                  </Badge>
                </Flex>
                <Text muted size={1} textOverflow="ellipsis">
                  {activeTicker
                    ? activeTicker.text_hi || activeTicker.linked_title || "Active alert"
                    : "No active breaking alert right now."}
                </Text>
                <Box>
                  <Button
                    mode="ghost"
                    tone={activeTicker ? "critical" : "default"}
                    icon={BoltIcon}
                    text={activeTicker ? "Manage / End Alert" : "Post Alert"}
                    onClick={() =>
                      router.navigateUrl({ path: "/studio/breaking-news" })
                    }
                  />
                </Box>
              </Stack>
            </Card>

            <Card padding={4} radius={2} border shadow={1}>
              <Stack gap={3}>
                <Heading size={1}>Pages &amp; Policies</Heading>
                <Text muted size={1}>
                  Edit About, Contact, Grievance Officer, policies ({pageCount} CMS pages).
                </Text>
                <Box>
                  <Button
                    mode="ghost"
                    icon={DocumentIcon}
                    text="Manage Pages"
                    onClick={() =>
                      router.navigateUrl({ path: "/studio/content/pages" })
                    }
                  />
                </Box>
              </Stack>
            </Card>
          </Grid>

          <Card radius={2} border>
            <Box
              padding={4}
              style={{ borderBottom: "1px solid var(--card-border-color)" }}
            >
              <Stack gap={3}>
                <Flex align="center" justify="space-between" gap={3} wrap="wrap">
                  <Flex align="center" gap={2} wrap="wrap">
                    <Heading size={1}>Posts</Heading>
                    {!loading ? (
                      <Flex gap={2} wrap="wrap">
                        {(
                          [
                            ["all", `All (${counts.all})`],
                            ["draft", `Drafts (${counts.draft})`],
                            ["in_review", `Review (${counts.in_review})`],
                            ["scheduled", `Scheduled (${counts.scheduled})`],
                            ["live", `Live (${counts.live})`],
                            ["archived", `Archived (${counts.archived})`],
                          ] as Array<[FilterTab, string]>
                        ).map(([tab, label]) => (
                          <Button
                            key={tab}
                            mode={filterTab === tab ? "default" : "ghost"}
                            fontSize={1}
                            padding={2}
                            text={label}
                            onClick={() => setFilterTab(tab)}
                          />
                        ))}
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
                      text="Open Posts Folder"
                      onClick={() =>
                        router.navigateUrl({ path: "/studio/content/all-articles" })
                      }
                    />
                  </Flex>
                </Flex>

                <Box style={{ maxWidth: 420 }}>
                  <TextInput
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.currentTarget.value)}
                    placeholder="Search posts by headline, slug, or category…"
                  />
                </Box>
              </Stack>
            </Box>

            {loading ? (
              <Flex align="center" justify="center" padding={5} gap={3}>
                <Spinner />
                <Text muted size={1}>
                  Loading posts…
                </Text>
              </Flex>
            ) : visibleRows.length === 0 ? (
              <Box padding={5}>
                <Text muted size={2}>
                  No posts match this filter.
                </Text>
              </Box>
            ) : (
              <Stack gap={0}>
                {visibleRows.map((row, idx) => {
                  const isBusy = busyId === row.cleanId;
                  const isConfirming = confirmDeleteId === row.cleanId;
                  const liveHref = row.slug
                    ? `/${row.sectionSlug}/${row.slug}`
                    : null;

                  const badgeMap: Record<
                    MergedArticleRow["workflowState"],
                    { label: string; tone: "positive" | "caution" | "primary" | "default" }
                  > = {
                    live: { label: "Live", tone: "positive" },
                    live_with_edits: {
                      label: "Live • Unsaved Draft Edits",
                      tone: "primary",
                    },
                    draft: { label: "Draft", tone: "caution" },
                    in_review: { label: "Ready for Review", tone: "primary" },
                    scheduled: { label: "Scheduled", tone: "primary" },
                    archived: { label: "Archived", tone: "default" },
                  };
                  const badge = badgeMap[row.workflowState];

                  return (
                    <Box
                      key={row.cleanId}
                      paddingX={4}
                      paddingY={3}
                      style={
                        idx === visibleRows.length - 1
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
                            {row.title_hi}
                          </Text>
                          <Flex align="center" gap={2} wrap="wrap">
                            <Text muted size={1}>
                              {row.categoryName ?? "Uncategorized"}
                              {row.regionName ? ` • ${row.regionName}` : ""}
                            </Text>
                            <Badge tone={badge.tone}>{badge.label}</Badge>
                          </Flex>
                        </Stack>

                        <Flex align="center" gap={2} wrap="wrap">
                          {(row.workflowState === "live" ||
                            row.workflowState === "live_with_edits") &&
                          liveHref ? (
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
                                id: row.cleanId,
                                type: "article",
                              })
                            }
                          />

                          {(row.workflowState === "live" ||
                            row.workflowState === "live_with_edits") ? (
                            <Button
                              mode="ghost"
                              tone="caution"
                              icon={ArchiveIcon}
                              disabled={isBusy}
                              text={isBusy ? "Archiving…" : "Archive"}
                              onClick={() => void handleArchive(row)}
                            />
                          ) : null}

                          {row.workflowState === "archived" ? (
                            <Button
                              mode="ghost"
                              tone="positive"
                              icon={RestoreIcon}
                              disabled={isBusy}
                              text={isBusy ? "Restoring…" : "Restore"}
                              onClick={() => void handleRestore(row)}
                            />
                          ) : null}

                          {isAdmin ? (
                            isConfirming ? (
                              <>
                                <Button
                                  tone="critical"
                                  disabled={isBusy}
                                  text={isBusy ? "Deleting…" : "Confirm Delete"}
                                  onClick={() => void handlePermanentDelete(row)}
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
                                onClick={() => setConfirmDeleteId(row.cleanId)}
                              />
                            )
                          ) : null}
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
