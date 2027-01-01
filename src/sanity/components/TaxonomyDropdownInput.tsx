"use client";

import { RefreshIcon } from "@sanity/icons/Refresh";
import { Box, Button, Flex, Select, Spinner, Stack, Text } from "@sanity/ui";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { type ReferenceInputProps, set, unset, useClient } from "sanity";
import { fetchTaxonomyCatalog, type TaxonomyCatalog } from "../lib/taxonomy";

interface DropdownItem {
  _id: string;
  label: string;
  slug?: string;
}

interface TaxonomyDropdownBaseProps extends ReferenceInputProps {
  kind: "category" | "region" | "author";
  emptyLabel: string;
  autoDefaultSlug?: string;
}

function mapCatalogToItems(
  result: TaxonomyCatalog,
  kind: "category" | "region" | "author"
): DropdownItem[] {
  if (kind === "category") {
    return result.categories.map((c) => ({
      _id: c._id,
      label: c.label,
      slug: c.slug,
    }));
  }
  if (kind === "region") {
    return result.regions.map((r) => ({
      _id: r._id,
      label: r.label,
      slug: r.slug,
    }));
  }
  return result.authors.map((a) => ({
    _id: a._id,
    label:
      a.name_en && a.name_en !== a.name_hi
        ? `${a.name_hi} — ${a.name_en}`
        : a.name_hi,
    slug: a.slug,
  }));
}

function TaxonomyDropdownBase({
  kind,
  emptyLabel,
  autoDefaultSlug,
  id,
  value,
  onChange,
  readOnly,
}: TaxonomyDropdownBaseProps) {
  const client = useClient({ apiVersion: "2026-02-01" });
  const [items, setItems] = useState<DropdownItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const autoAppliedRef = useRef(false);

  useEffect(() => {
    let active = true;

    void fetchTaxonomyCatalog(client, { force: false })
      .then((result) => {
        if (!active) return;
        const mapped = mapCatalogToItems(result, kind);
        setItems(mapped);
        setError(result.error && mapped.length === 0 ? result.error : null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Could not load dropdown options."
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [client, kind]);

  const currentRef = value?._ref ?? "";

  useEffect(() => {
    if (
      !autoDefaultSlug ||
      readOnly ||
      loading ||
      autoAppliedRef.current ||
      currentRef ||
      items.length === 0
    ) {
      return;
    }

    const preferred =
      items.find((item) => item.slug === autoDefaultSlug) ?? items[0];
    if (preferred) {
      autoAppliedRef.current = true;
      onChange(set({ _type: "reference", _ref: preferred._id }));
    }
  }, [autoDefaultSlug, currentRef, items, loading, onChange, readOnly]);

  const hasCurrentInItems =
    currentRef !== "" && items.some((item) => item._id === currentRef);

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextId = event.currentTarget.value;
    autoAppliedRef.current = true;
    if (!nextId) {
      onChange(unset());
      return;
    }
    onChange(set({ _type: "reference", _ref: nextId }));
  }

  async function handleRefresh() {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchTaxonomyCatalog(client, { force: true });
      const mapped = mapCatalogToItems(result, kind);
      setItems(mapped);
      if (result.error && mapped.length === 0) {
        setError(result.error);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not refresh dropdown options."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack gap={2}>
      <Flex align="center" gap={2}>
        <Box flex={1}>
          <Select
            id={id}
            value={currentRef}
            onChange={handleChange}
            onFocus={() => {
              void fetchTaxonomyCatalog(client, { force: false }).then((result) => {
                const mapped = mapCatalogToItems(result, kind);
                if (mapped.length > 0) setItems(mapped);
              });
            }}
            disabled={Boolean(readOnly) || (loading && items.length === 0)}
            fontSize={2}
            padding={3}
          >
            <option value="">
              {loading && items.length === 0 ? "Loading..." : emptyLabel}
            </option>
            {currentRef && !hasCurrentInItems ? (
              <option value={currentRef}>Current selection ({currentRef})</option>
            ) : null}
            {items.map((item) => (
              <option key={item._id} value={item._id}>
                {item.label}
              </option>
            ))}
          </Select>
        </Box>

        {loading ? (
          <Box paddingX={2}>
            <Spinner muted />
          </Box>
        ) : (
          <Button
            type="button"
            mode="ghost"
            tone="default"
            icon={RefreshIcon}
            title="Refresh list"
            aria-label="Refresh list"
            onClick={() => void handleRefresh()}
            disabled={Boolean(readOnly)}
          />
        )}
      </Flex>

      {error ? (
        <Text size={1} muted>
          Note: {error}
        </Text>
      ) : null}
    </Stack>
  );
}

export function CategoryDropdownInput(props: ReferenceInputProps) {
  const isModuleField = props.id.includes("homepage_category_modules");
  return (
    <TaxonomyDropdownBase
      {...props}
      kind="category"
      emptyLabel="— Select a category —"
      autoDefaultSlug={isModuleField ? undefined : "india"}
    />
  );
}

export function RegionDropdownInput(props: ReferenceInputProps) {
  return (
    <TaxonomyDropdownBase
      {...props}
      kind="region"
      emptyLabel="National / All India (No specific state)"
    />
  );
}

export function AuthorDropdownInput(props: ReferenceInputProps) {
  return (
    <TaxonomyDropdownBase
      {...props}
      kind="author"
      emptyLabel="— Newsroom Desk (Default) —"
      autoDefaultSlug="taaza-samachar-desk"
    />
  );
}
