"use client";

import { RefreshIcon } from "@sanity/icons/Refresh";
import {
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
import { useCallback, useEffect, useState } from "react";

interface CityStat {
  location: string;
  views: number;
}

interface ArticleStat {
  slug: string;
  title: string;
  views: number;
  lastViewedAt: string;
}

interface ViewsPayload {
  totalViews: number;
  topCities: CityStat[];
  topArticles: ArticleStat[];
}

function formatCompactViews(count: number): string {
  if (count >= 1_000_000) {
    const val = (count / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${val}M`;
  }
  if (count >= 1_000) {
    const val = (count / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${val}k`;
  }
  return count.toLocaleString("en-IN");
}

export function ViewsAnalyticsTool() {
  const [data, setData] = useState<ViewsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/views", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as ViewsPayload;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/views", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ViewsPayload>;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load stats");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Box padding={[4, 5, 6]}>
      <Container width={2}>
        <Stack gap={5}>
          <Flex align="center" justify="space-between" gap={3} wrap="wrap">
            <Stack gap={2}>
              <Heading size={3}>Views &amp; Reader Locations</Heading>
              <Text muted size={2}>
                Live article view counts and city/region breakdown from Cloudflare edge.
              </Text>
            </Stack>
            <Button
              mode="ghost"
              icon={RefreshIcon}
              text={loading ? "Refreshing..." : "Refresh"}
              disabled={loading}
              onClick={() => void loadStats()}
            />
          </Flex>

          {error ? (
            <Card tone="critical" padding={3} radius={2} border>
              <Text size={1}>Could not load stats: {error}</Text>
            </Card>
          ) : null}

          {loading && !data ? (
            <Flex align="center" justify="center" padding={5}>
              <Spinner />
            </Flex>
          ) : null}

          {data ? (
            <Stack gap={4}>
              <Card padding={4} radius={2} border shadow={1}>
                <Stack gap={2}>
                  <Text size={1} muted weight="semibold">
                    TOTAL ARTICLE VIEWS
                  </Text>
                  <Heading size={4}>
                    {formatCompactViews(data.totalViews)}
                  </Heading>
                </Stack>
              </Card>

              <Grid gridTemplateColumns={[1, 1, 3]} gap={4}>
                <Card padding={4} radius={2} border>
                  <Stack gap={3}>
                    <Heading size={1}>Top Locations (City / State)</Heading>
                    {data.topCities.length === 0 ? (
                      <Text size={1} muted>
                        No location data yet.
                      </Text>
                    ) : (
                      <Stack gap={2}>
                        {data.topCities.map((c) => (
                          <Flex
                            key={c.location}
                            align="center"
                            justify="space-between"
                            gap={2}
                            style={{
                              borderBottom: "1px solid var(--card-border-color)",
                              paddingBottom: "8px",
                            }}
                          >
                            <Text size={1}>{c.location}</Text>
                            <Text size={1} weight="bold">
                              {formatCompactViews(c.views)}
                            </Text>
                          </Flex>
                        ))}
                      </Stack>
                    )}
                  </Stack>
                </Card>

                <Card padding={4} radius={2} border style={{ gridColumn: "span 2" }}>
                  <Stack gap={3}>
                    <Heading size={1}>Top Articles by Views</Heading>
                    {data.topArticles.length === 0 ? (
                      <Text size={1} muted>
                        No article views recorded yet.
                      </Text>
                    ) : (
                      <Stack gap={3}>
                        {data.topArticles.map((a) => (
                          <Flex
                            key={a.slug}
                            align="center"
                            justify="space-between"
                            gap={3}
                            style={{
                              borderBottom: "1px solid var(--card-border-color)",
                              paddingBottom: "8px",
                            }}
                          >
                            <Stack gap={1} style={{ flex: 1 }}>
                              <Text size={1} weight="semibold">
                                {a.title}
                              </Text>
                              <Text size={0} muted>
                                /{a.slug}
                              </Text>
                            </Stack>
                            <Text size={1} weight="bold">
                              {formatCompactViews(a.views)}
                            </Text>
                          </Flex>
                        ))}
                      </Stack>
                    )}
                  </Stack>
                </Card>
              </Grid>
            </Stack>
          ) : null}
        </Stack>
      </Container>
    </Box>
  );
}
