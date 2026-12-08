"use client";

import { ArchiveIcon } from "@sanity/icons/Archive";
import { BoltIcon } from "@sanity/icons/Bolt";
import { CheckmarkCircleIcon } from "@sanity/icons/CheckmarkCircle";
import { RestoreIcon } from "@sanity/icons/Restore";
import { TrashIcon } from "@sanity/icons/Trash";
import { useState } from "react";
import {
  type DocumentActionComponent,
  type DocumentActionProps,
  type DocumentActionsContext,
  useClient,
  useCurrentUser,
  useDocumentOperation,
} from "sanity";
import { useRouter } from "sanity/router";
import { generateHinglishSlug } from "@/lib/hindi";
import { normalizeUrlPath } from "@/lib/urls";

interface ArticleDocShape {
  _id?: string;
  _type?: string;
  title_hi?: string;
  status?: string;
  published_at?: string;
  updated_at?: string;
  section_slug?: string;
  previous_slugs?: string[];
  slug_en?: { current?: string };
  category_id?: { _ref?: string };
}

function wrapArticlePublish(
  OriginalPublish: DocumentActionComponent
): DocumentActionComponent {
  return function EditorialPublishAction(props: DocumentActionProps) {
    const client = useClient({ apiVersion: "2026-02-01" });
    const result = OriginalPublish(props);
    const [busy, setBusy] = useState(false);

    if (!result) return result;

    const draftDoc = props.draft as ArticleDocShape | null;
    const publishedDoc = props.published as ArticleDocShape | null;
    const activeDoc = draftDoc ?? publishedDoc;

    return {
      ...result,
      label: busy
        ? "Publishing…"
        : publishedDoc
          ? "Update Live Post"
          : "Publish Post",
      disabled: result.disabled || busy,
      onHandle: async () => {
        if (!activeDoc?._id) {
          await result.onHandle?.();
          return;
        }

        setBusy(true);
        try {
          const cleanId = props.id.replace(/^drafts\./, "");
          const nowIso =
            (await client.fetch<string>("now()").catch(() => null)) ||
            new Date().toISOString();

          // Resolve category slug if needed for section_slug
          let categorySlug = "india";
          if (activeDoc.category_id?._ref) {
            const cat = await client
              .fetch<{ slug?: string } | null>(
                `*[_id == $id][0]{ "slug": slug_en.current }`,
                { id: activeDoc.category_id._ref }
              )
              .catch(() => null);
            if (cat?.slug) categorySlug = cat.slug;
          }

          // Preserve existing section_slug if already published once; otherwise set it
          const nextSectionSlug =
            activeDoc.section_slug?.trim() ||
            publishedDoc?.section_slug?.trim() ||
            categorySlug;

          // Resolve or generate slug & handle simultaneous publish collision
          let nextSlug =
            activeDoc.slug_en?.current?.trim() ||
            generateHinglishSlug(activeDoc.title_hi || "khabar");

          const existingCollisions = await client.fetch<Array<{ _id: string }>>(
            `*[_type == "article" && slug_en.current == $slug && !(_id in [$draftId, $pubId])]{ _id }`,
            {
              slug: nextSlug,
              draftId: `drafts.${cleanId}`,
              pubId: cleanId,
            }
          );

          if (existingCollisions.length > 0) {
            let suffix = 2;
            while (suffix < 50) {
              const candidate = `${nextSlug}-${suffix}`;
              const taken = await client.fetch<number>(
                `count(*[_type == "article" && slug_en.current == $slug && !(_id in [$draftId, $pubId])])`,
                {
                  slug: candidate,
                  draftId: `drafts.${cleanId}`,
                  pubId: cleanId,
                }
              );
              if (taken === 0) {
                nextSlug = candidate;
                break;
              }
              suffix += 1;
            }
          }

          // Check if live URL deliberately changed and create a permanent redirect
          const prevSection = publishedDoc?.section_slug?.trim() || categorySlug;
          const prevSlug = publishedDoc?.slug_en?.current?.trim();
          if (
            publishedDoc &&
            prevSlug &&
            (prevSlug !== nextSlug || prevSection !== nextSectionSlug)
          ) {
            const fromPath = normalizeUrlPath(`/${prevSection}/${prevSlug}`);
            const toPath = normalizeUrlPath(`/${nextSectionSlug}/${nextSlug}`);
            if (fromPath !== toPath) {
              const loopExists = await client.fetch<number>(
                `count(*[_type == "redirect" && from_path == $to && to_path == $from])`,
                { to: toPath, from: fromPath }
              );
              if (loopExists === 0) {
                await client.create({
                  _type: "redirect",
                  from_path: fromPath,
                  to_path: toPath,
                  permanent: true,
                  note: `Auto-created on permalink update for article ${cleanId}`,
                });
              }
            }
          }

          const firstPublishedAt =
            publishedDoc?.published_at ||
            (activeDoc.status !== "scheduled" ? activeDoc.published_at : undefined) ||
            nowIso;

          const updatedPrevSlugs = Array.from(
            new Set([
              ...(publishedDoc?.previous_slugs ?? activeDoc.previous_slugs ?? []),
              ...(publishedDoc && prevSlug && prevSlug !== nextSlug ? [prevSlug] : []),
            ])
          );

          await client
            .patch(activeDoc._id)
            .set({
              status: "published",
              section_slug: nextSectionSlug,
              slug_en: { _type: "slug", current: nextSlug },
              ...(updatedPrevSlugs.length > 0 ? { previous_slugs: updatedPrevSlugs } : {}),
              published_at: firstPublishedAt,
              updated_at: nowIso,
            })
            .commit();

          await result.onHandle?.();
        } finally {
          setBusy(false);
        }
      },
    };
  };
}

function wrapBreakingPublish(
  OriginalPublish: DocumentActionComponent
): DocumentActionComponent {
  return function BreakingPublishAction(props: DocumentActionProps) {
    const client = useClient({ apiVersion: "2026-02-01" });
    const result = OriginalPublish(props);
    if (!result) return result;

    return {
      ...result,
      onHandle: async () => {
        const doc = (props.draft ?? props.published) as
          | { _id?: string; status?: string; is_breaking?: boolean; started_at?: string }
          | undefined;
        const cleanId = props.id.replace(/^drafts\./, "");
        const isActive =
          (doc?.status ? doc.status === "active" : true) &&
          doc?.is_breaking !== false;

        if (isActive && doc?._id) {
          const nowIso = new Date().toISOString();
          await client
            .patch(doc._id)
            .set({
              status: "active",
              is_breaking: true,
              started_at: doc.started_at || nowIso,
            })
            .commit()
            .catch(() => null);

          // Supersede any other active breaking ticker so only one alert is live
          const otherActives = await client.fetch<string[]>(
            `*[_type == "breakingTicker" && !(_id in [$draftId, $pubId]) && (status == "active" || is_breaking == true)]._id`,
            { draftId: `drafts.${cleanId}`, pubId: cleanId }
          );
          if (otherActives.length > 0) {
            const tx = client.transaction();
            for (const otherId of otherActives) {
              tx.patch(otherId, (p) =>
                p.set({
                  status: "superseded",
                  is_breaking: false,
                  ended_at: nowIso,
                })
              );
            }
            await tx.commit().catch(() => null);
          }
        }

        await result.onHandle?.();
      },
    };
  };
}

function SubmitForReviewAction(props: DocumentActionProps) {
  const client = useClient({ apiVersion: "2026-02-01" });
  const [busy, setBusy] = useState(false);

  if (props.type !== "article") return null;
  const activeDoc = (props.draft ?? props.published) as ArticleDocShape | undefined;
  if (!activeDoc || activeDoc.status === "archived" || activeDoc.status === "in_review") {
    return null;
  }
  if (props.published && !props.draft) return null;

  return {
    label: busy ? "Sending…" : "Submit for Review",
    icon: CheckmarkCircleIcon,
    tone: "primary" as const,
    disabled: busy,
    onHandle: async () => {
      setBusy(true);
      try {
        const targetId = props.draft?._id ?? `drafts.${props.id.replace(/^drafts\./, "")}`;
        await client.patch(targetId).set({ status: "in_review" }).commit();
        props.onComplete();
      } finally {
        setBusy(false);
      }
    },
  };
}

function ArchiveArticleAction(props: DocumentActionProps) {
  const client = useClient({ apiVersion: "2026-02-01" });
  const { unpublish } = useDocumentOperation(props.id, props.type);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  if (props.type !== "article") return null;
  const activeDoc = (props.draft ?? props.published) as ArticleDocShape | undefined;
  if (!activeDoc || activeDoc.status === "archived" || !props.published) {
    return null;
  }

  return {
    label: "Archive Post",
    icon: ArchiveIcon,
    tone: "caution" as const,
    disabled: busy,
    onHandle: () => setConfirmOpen(true),
    dialog: confirmOpen
      ? {
          type: "confirm" as const,
          tone: "caution" as const,
          message:
            "Withdraw this post from the website and move it to Archived? Content and revisions are preserved for recovery.",
          confirmButtonText: busy ? "Archiving…" : "Archive Post",
          cancelButtonText: "Cancel",
          onCancel: () => setConfirmOpen(false),
          onConfirm: async () => {
            setBusy(true);
            try {
              const cleanId = props.id.replace(/^drafts\./, "");
              const source = (props.draft ?? props.published) as Record<string, unknown>;
              const { _rev: _ignoredRev, ...rest } = source;
              void _ignoredRev;
              const draftPayload = {
                ...rest,
                _id: `drafts.${cleanId}`,
                _type: "article",
                status: "archived",
                updated_at: new Date().toISOString(),
              };
              await client.createOrReplace(draftPayload as never);
              unpublish.execute();
              setConfirmOpen(false);
              props.onComplete();
            } finally {
              setBusy(false);
            }
          },
        }
      : undefined,
  };
}

function RestoreArticleAction(props: DocumentActionProps) {
  const client = useClient({ apiVersion: "2026-02-01" });
  const [busy, setBusy] = useState(false);

  if (props.type !== "article") return null;
  const activeDoc = (props.draft ?? props.published) as ArticleDocShape | undefined;
  if (!activeDoc || activeDoc.status !== "archived") {
    return null;
  }

  return {
    label: busy ? "Restoring…" : "Restore to Drafts",
    icon: RestoreIcon,
    tone: "positive" as const,
    disabled: busy,
    onHandle: async () => {
      setBusy(true);
      try {
        const targetId = activeDoc._id || `drafts.${props.id.replace(/^drafts\./, "")}`;
        await client.patch(targetId).set({ status: "draft" }).commit();
        props.onComplete();
      } finally {
        setBusy(false);
      }
    },
  };
}

function CreateBreakingAlertShortcutAction(props: DocumentActionProps) {
  const router = useRouter();
  if (props.type !== "article" || !props.published) return null;

  const doc = props.published as ArticleDocShape;
  if (doc.status && doc.status !== "published") return null;

  return {
    label: "Set as Breaking Alert",
    icon: BoltIcon,
    onHandle: () => {
      const cleanId = props.id.replace(/^drafts\./, "");
      router.navigateUrl({
        path: `/studio/breaking-news?articleId=${encodeURIComponent(cleanId)}`,
      });
    },
  };
}

function AdminPermanentDeleteAction(props: DocumentActionProps) {
  const { del } = useDocumentOperation(props.id, props.type);
  const currentUser = useCurrentUser();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isAdmin = Boolean(
    currentUser?.roles?.some((r) => r.name === "administrator")
  );
  if (!isAdmin || (!props.draft && !props.published)) {
    return null;
  }

  return {
    label: "Delete Permanently",
    icon: TrashIcon,
    tone: "critical" as const,
    onHandle: () => setConfirmOpen(true),
    dialog: confirmOpen
      ? {
          type: "confirm" as const,
          tone: "critical" as const,
          message:
            "Administrator action: Permanently delete this document and all its versions? For articles, prefer Archive so revisions remain recoverable.",
          confirmButtonText: "Delete Permanently",
          cancelButtonText: "Cancel",
          onCancel: () => setConfirmOpen(false),
          onConfirm: () => {
            del.execute();
            setConfirmOpen(false);
            props.onComplete();
          },
        }
      : undefined,
  };
}

export function resolveStudioDocumentActions(
  prev: DocumentActionComponent[],
  context: DocumentActionsContext
): DocumentActionComponent[] {
  const isSingleton = Boolean(context.singleton);

  const wrapped = prev
    .filter((action) => !(action.action === "delete" && !isSingleton))
    .map((action) => {
      if (action.action === "publish") {
        if (context.schemaType === "article") {
          return wrapArticlePublish(action);
        }
        if (context.schemaType === "breakingTicker") {
          return wrapBreakingPublish(action);
        }
      }
      return action;
    });

  if (context.schemaType === "article") {
    wrapped.push(
      SubmitForReviewAction,
      ArchiveArticleAction,
      RestoreArticleAction,
      CreateBreakingAlertShortcutAction
    );
  }

  if (!isSingleton) {
    wrapped.push(AdminPermanentDeleteAction);
  }

  return wrapped;
}
