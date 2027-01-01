"use client";

import { AddIcon } from "@sanity/icons/Add";
import { BoltIcon } from "@sanity/icons/Bolt";
import { CloseCircleIcon } from "@sanity/icons/CloseCircle";
import { RefreshIcon } from "@sanity/icons/Refresh";
import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Flex,
  Heading,
  Radio,
  Select,
  Spinner,
  Stack,
  Text,
  TextInput,
} from "@sanity/ui";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useClient } from "sanity";

interface PublishedArticleOption {
  _id: string;
  title_hi: string;
  slug?: string;
  section_slug?: string;
}

interface TickerHistoryItem {
  _id: string;
  text_hi?: string;
  source_mode?: string;
  status?: string;
  is_breaking?: boolean;
  expires_at?: string;
  started_at?: string;
  ended_at?: string;
  _updatedAt: string;
  linked_article_id?: string;
  linked_title?: string;
}

function toIstInputDefault(hoursAhead = 24): string {
  const target = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .formatToParts(target)
    .reduce<Record<string, string>>((acc, part) => {
      if (part.type !== "literal") acc[part.type] = part.value;
      return acc;
    }, {});
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return `${parts.year}-${parts.month}-${parts.day}T${hour}:${parts.minute}`;
}

function parseIstInputToDate(value: string): Date {
  if (!value) return new Date(NaN);
  // Treat datetime-local value explicitly as IST (+05:30) regardless of browser timezone
  const normalized = value.length === 16 ? `${value}:00+05:30` : `${value}+05:30`;
  return new Date(normalized);
}

function formatIstDisplay(iso: string | undefined): string {
  if (!iso) return "No expiry set";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return (
    d.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }) + " IST"
  );
}

function getInitialArticleParam(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.search).get("articleId") || "";
}

const BREAKING_TOOL_QUERY = /* groq */ `{
  "tickers": *[_type == "breakingTicker" && !(_id in path("drafts.**"))] | order(coalesce(started_at, _updatedAt) desc)[0...20] {
    _id,
    text_hi,
    source_mode,
    status,
    is_breaking,
    expires_at,
    started_at,
    ended_at,
    _updatedAt,
    "linked_article_id": linked_article_id._ref,
    "linked_title": linked_article_id->title_hi
  },
  "articles": *[_type == "article" && !(_id in path("drafts.**")) && coalesce(status, "published") == "published"] | order(coalesce(published_at, _createdAt) desc)[0...250] {
    _id,
    title_hi,
    "slug": slug_en.current,
    section_slug
  }
}`;

export function BreakingNewsTool() {
  const client = useClient({ apiVersion: "2026-02-01" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [tickers, setTickers] = useState<TickerHistoryItem[]>([]);
  const [articles, setArticles] = useState<PublishedArticleOption[]>([]);
  const [loadedAtMs, setLoadedAtMs] = useState(0);

  const [mode, setMode] = useState<"standalone" | "story">(() =>
    getInitialArticleParam() ? "story" : "standalone"
  );
  const [selectedArticleId, setSelectedArticleId] = useState<string>(() =>
    getInitialArticleParam()
  );
  const [headline, setHeadline] = useState("");
  const [expiresLocal, setExpiresLocal] = useState(() => toIstInputDefault(24));

  const fetchAndApply = useCallback(async () => {
    const data = await client.fetch<{
      tickers: TickerHistoryItem[];
      articles: PublishedArticleOption[];
    }>(BREAKING_TOOL_QUERY);
    setTickers(data?.tickers ?? []);
    setArticles(data?.articles ?? []);
    setLoadedAtMs(Date.now());
  }, [client]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchAndApply();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load breaking alerts."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchAndApply]);

  useEffect(() => {
    let active = true;
    void client
      .fetch<{
        tickers: TickerHistoryItem[];
        articles: PublishedArticleOption[];
      }>(BREAKING_TOOL_QUERY)
      .then((data) => {
        if (!active) return;
        setTickers(data?.tickers ?? []);
        setArticles(data?.articles ?? []);
        setLoadedAtMs(Date.now());
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load breaking alerts."
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client]);

  const activeTickers = useMemo(() => {
    return tickers.filter((t) => {
      const isActiveState = t.status ? t.status === "active" : Boolean(t.is_breaking);
      if (!isActiveState || !t.is_breaking) return false;
      if (!t.expires_at) return true;
      return new Date(t.expires_at).getTime() > loadedAtMs;
    });
  }, [loadedAtMs, tickers]);

  const selectedArticle = articles.find((a) => a._id === selectedArticleId);
  const previewHeadline =
    headline.trim() ||
    (mode === "story" ? selectedArticle?.title_hi || "" : "") ||
    "ब्रेकिंग न्यूज़ हेडिंग यहां दिखेगी…";

  async function handlePublishAlert() {
    setError(null);
    setStatusMsg(null);

    if (mode === "standalone" && !headline.trim()) {
      setError("Please type a short breaking headline.");
      return;
    }
    if (mode === "story" && !selectedArticleId) {
      setError("Please select a published story to link.");
      return;
    }

    const expiresDate = parseIstInputToDate(expiresLocal);
    if (Number.isNaN(expiresDate.getTime()) || expiresDate.getTime() <= Date.now()) {
      setError("End time must be in the future.");
      return;
    }

    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      await client.create({
        _type: "breakingTicker",
        source_mode: mode,
        text_hi: headline.trim() || undefined,
        ...(mode === "story" && selectedArticleId
          ? {
              linked_article_id: {
                _type: "reference",
                _ref: selectedArticleId,
              },
            }
          : {}),
        status: "active",
        is_breaking: true,
        started_at: nowIso,
        expires_at: expiresDate.toISOString(),
        priority: 1,
      });

      setHeadline("");
      setStatusMsg(
        "Breaking alert added! All active alerts rotate automatically on the website."
      );
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not publish breaking alert."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEndAlert(id: string) {
    setSubmitting(true);
    setError(null);
    setStatusMsg(null);
    try {
      await client
        .patch(id)
        .set({
          status: "ended",
          is_breaking: false,
          ended_at: new Date().toISOString(),
        })
        .commit();
      setStatusMsg("Breaking alert ended and moved to history.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not end alert.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box padding={[4, 5, 6]}>
      <Container width={2}>
        <Stack gap={5}>
          <Flex align="center" justify="space-between" gap={3} wrap="wrap">
            <Stack gap={2}>
              <Heading size={3}>Breaking News Alerts</Heading>
              <Text muted size={2}>
                Add one or more breaking headlines. All active alerts rotate automatically on the website until ended or expired.
              </Text>
            </Stack>
            <Button
              mode="ghost"
              icon={RefreshIcon}
              text="Refresh"
              onClick={() => void loadData()}
            />
          </Flex>

          {error ? (
            <Card tone="critical" padding={3} radius={2} border>
              <Text size={1}>{error}</Text>
            </Card>
          ) : null}

          {statusMsg ? (
            <Card tone="positive" padding={3} radius={2} border>
              <Text size={1}>{statusMsg}</Text>
            </Card>
          ) : null}

          <Card
            padding={4}
            radius={2}
            border
            tone={activeTickers.length > 0 ? "critical" : "default"}
          >
            <Stack gap={3}>
              <Flex align="center" justify="space-between" gap={3} wrap="wrap">
                <Flex align="center" gap={2}>
                  <BoltIcon />
                  <Heading size={1}>Live Breaking Alerts ({activeTickers.length})</Heading>
                  <Badge tone={activeTickers.length > 0 ? "critical" : "default"}>
                    {activeTickers.length > 0 ? `${activeTickers.length} LIVE` : "NONE ACTIVE"}
                  </Badge>
                </Flex>
              </Flex>

              {loading ? (
                <Spinner />
              ) : activeTickers.length > 0 ? (
                <Stack gap={3}>
                  {activeTickers.map((item) => (
                    <Card key={item._id} padding={3} radius={2} border>
                      <Flex align="center" justify="space-between" gap={3} wrap="wrap">
                        <Stack gap={1} style={{ flex: 1 }}>
                          <Text size={2} weight="semibold">
                            {item.text_hi || item.linked_title || "Linked story"}
                          </Text>
                          <Text size={1} muted>
                            Ends automatically: {formatIstDisplay(item.expires_at)}
                            {item.linked_article_id
                              ? " • Linked to live story"
                              : " • Standalone text"}
                          </Text>
                        </Stack>
                        <Button
                          tone="critical"
                          mode="ghost"
                          icon={CloseCircleIcon}
                          disabled={submitting}
                          text="End"
                          onClick={() => void handleEndAlert(item._id)}
                        />
                      </Flex>
                    </Card>
                  ))}
                </Stack>
              ) : (
                <Text size={2} muted>
                  No breaking alert is currently active on the website.
                </Text>
              )}
            </Stack>
          </Card>

          <Card padding={4} radius={2} border shadow={1}>
            <Stack gap={4}>
              <Heading size={1}>
                {activeTickers.length > 0 ? "Add Another Breaking Alert" : "Publish New Breaking Alert"}
              </Heading>

              <Flex gap={4} wrap="wrap">
                <Flex align="center" gap={2}>
                  <Radio
                    id="mode-standalone"
                    name="breaking-mode"
                    checked={mode === "standalone"}
                    onChange={() => setMode("standalone")}
                  />
                  <label htmlFor="mode-standalone">
                    <Text size={2}>Short Standalone Headline</Text>
                  </label>
                </Flex>
                <Flex align="center" gap={2}>
                  <Radio
                    id="mode-story"
                    name="breaking-mode"
                    checked={mode === "story"}
                    onChange={() => setMode("story")}
                  />
                  <label htmlFor="mode-story">
                    <Text size={2}>Link a Published Story</Text>
                  </label>
                </Flex>
              </Flex>

              {mode === "story" ? (
                <Stack gap={2}>
                  <Text size={1} weight="semibold">
                    Select Published Story
                  </Text>
                  <Select
                    value={selectedArticleId}
                    onChange={(e) => setSelectedArticleId(e.currentTarget.value)}
                  >
                    <option value="">— Choose a live post —</option>
                    {articles.map((art) => (
                      <option key={art._id} value={art._id}>
                        {art.title_hi}
                      </option>
                    ))}
                  </Select>
                </Stack>
              ) : null}

              <Stack gap={2}>
                <Text size={1} weight="semibold">
                  {mode === "story"
                    ? "Custom Alert Headline (Optional — leave blank to use story headline)"
                    : "Breaking Headline (Hindi Unicode)"}
                </Text>
                <TextInput
                  value={headline}
                  onChange={(e) => setHeadline(e.currentTarget.value)}
                  placeholder="संक्षिप्त और स्पष्ट ब्रेकिंग हेडलाइन लिखें…"
                />
              </Stack>

              <Stack gap={2}>
                <Text size={1} weight="semibold">
                  Auto-Hide / End Time (Defaults to 24 hours)
                </Text>
                <Flex gap={2} wrap="wrap" align="center">
                  <Box style={{ minWidth: 240 }}>
                    <TextInput
                      type="datetime-local"
                      value={expiresLocal}
                      onChange={(e) => setExpiresLocal(e.currentTarget.value)}
                    />
                  </Box>
                  <Button
                    mode="ghost"
                    text="+6h"
                    onClick={() => setExpiresLocal(toIstInputDefault(6))}
                  />
                  <Button
                    mode="ghost"
                    text="+12h"
                    onClick={() => setExpiresLocal(toIstInputDefault(12))}
                  />
                  <Button
                    mode="ghost"
                    text="+24h"
                    onClick={() => setExpiresLocal(toIstInputDefault(24))}
                  />
                </Flex>
              </Stack>

              <Card padding={3} radius={2} border tone="transparent">
                <Stack gap={2}>
                  <Text size={1} muted weight="semibold">
                    Website Preview
                  </Text>
                  <Flex align="center" gap={3}>
                    <Badge tone="critical">ब्रेकिंग</Badge>
                    <Text size={2} weight="semibold">
                      {previewHeadline}
                    </Text>
                  </Flex>
                </Stack>
              </Card>

              <Box>
                <Button
                  tone="critical"
                  icon={AddIcon}
                  disabled={submitting}
                  text={
                    submitting
                      ? "Publishing…"
                      : activeTickers.length > 0
                        ? "Add Breaking Alert"
                        : "Publish Breaking Alert"
                  }
                  onClick={() => void handlePublishAlert()}
                />
              </Box>
            </Stack>
          </Card>

          {tickers.length > 0 ? (
            <Card radius={2} border>
              <Box
                padding={4}
                style={{ borderBottom: "1px solid var(--card-border-color)" }}
              >
                <Heading size={1}>Alert History</Heading>
              </Box>
              <Stack gap={0}>
                {tickers.map((t, idx) => {
                  const isExpired =
                    t.expires_at && new Date(t.expires_at).getTime() <= loadedAtMs;
                  const label =
                    t.status === "superseded"
                      ? "Superseded"
                      : t.status === "ended" || !t.is_breaking
                        ? "Ended"
                        : isExpired
                          ? "Expired"
                          : "Live";
                  const tone =
                    label === "Live"
                      ? "critical"
                      : label === "Ended"
                        ? "default"
                        : "caution";

                  return (
                    <Box
                      key={t._id}
                      paddingX={4}
                      paddingY={3}
                      style={
                        idx === tickers.length - 1
                          ? undefined
                          : { borderBottom: "1px solid var(--card-border-color)" }
                      }
                    >
                      <Flex align="center" justify="space-between" gap={3} wrap="wrap">
                        <Stack gap={1} style={{ minWidth: 0, flex: 1 }}>
                          <Text size={2} weight="semibold">
                            {t.text_hi || t.linked_title || "Untitled Alert"}
                          </Text>
                          <Text size={1} muted>
                            Started: {formatIstDisplay(t.started_at || t._updatedAt)} • Ends:{" "}
                            {formatIstDisplay(t.expires_at)}
                          </Text>
                        </Stack>
                        <Badge tone={tone}>{label}</Badge>
                      </Flex>
                    </Box>
                  );
                })}
              </Stack>
            </Card>
          ) : null}
        </Stack>
      </Container>
    </Box>
  );
}
