"use client";

import { TrashIcon } from "@sanity/icons/Trash";
import { useState } from "react";
import {
  type DocumentActionComponent,
  type DocumentActionProps,
  type DocumentActionsContext,
  useClient,
  useDocumentOperation,
} from "sanity";

async function triggerRevalidate(doc?: {
  slug?: string;
  category?: string;
  region?: string;
}) {
  try {
    await fetch("/api/studio/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doc ?? {}),
    });
  } catch {
    // Non-fatal in offline/static modes
  }
}

function wrapWithRevalidate(
  OriginalAction: DocumentActionComponent,
  options?: { autoSetPublishedStatus?: boolean }
): DocumentActionComponent {
  return function WrappedAction(props: DocumentActionProps) {
    const client = useClient({ apiVersion: "2026-02-01" });
    const result = OriginalAction(props);
    if (!result) return result;

    return {
      ...result,
      onHandle: async () => {
        if (options?.autoSetPublishedStatus && props.type === "article") {
          const sourceDoc = (props.draft ?? props.published) as
            | {
                _id?: string;
                status?: string;
                published_at?: string;
                slug_en?: { current?: string };
              }
            | undefined;

          if (sourceDoc?._id) {
            const updates: Record<string, unknown> = {};
            if (!sourceDoc.status || sourceDoc.status === "draft") {
              updates.status = "published";
            }
            if (!sourceDoc.published_at) {
              updates.published_at = new Date().toISOString();
            }
            updates.updated_at = new Date().toISOString();

            await client.patch(sourceDoc._id).set(updates).commit().catch(() => null);
          }
        }

        await result.onHandle?.();

        const slug = (
          (props.draft ?? props.published) as
            | { slug_en?: { current?: string } }
            | undefined
        )?.slug_en?.current;

        setTimeout(() => {
          void triggerRevalidate({ slug });
        }, 450);
      },
    };
  };
}

function QuickDeleteAction(props: DocumentActionProps) {
  const { del } = useDocumentOperation(props.id, props.type);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!props.draft && !props.published) {
    return null;
  }

  return {
    label: "Delete",
    icon: TrashIcon,
    tone: "critical" as const,
    onHandle: () => {
      setConfirmOpen(true);
    },
    dialog: confirmOpen
      ? {
          type: "confirm" as const,
          tone: "critical" as const,
          message:
            "Permanently delete this item from the website and CMS? This cannot be undone.",
          confirmButtonText: "Delete Permanently",
          cancelButtonText: "Cancel",
          onCancel: () => {
            setConfirmOpen(false);
          },
          onConfirm: () => {
            del.execute();
            setConfirmOpen(false);
            props.onComplete();
            setTimeout(() => {
              void triggerRevalidate();
            }, 450);
          },
        }
      : undefined,
  };
}

export function resolveStudioDocumentActions(
  prev: DocumentActionComponent[],
  context: DocumentActionsContext
): DocumentActionComponent[] {
  const isSingleton = context.schemaType === "siteSettings";

  const wrapped = prev
    .filter((action) => !(action.action === "delete" && !isSingleton))
    .map((action) => {
      if (action.action === "publish") {
        return wrapWithRevalidate(action, {
          autoSetPublishedStatus: context.schemaType === "article",
        });
      }
      if (action.action === "unpublish" || action.action === "delete") {
        return wrapWithRevalidate(action);
      }
      return action;
    });

  if (!isSingleton) {
    wrapped.push(QuickDeleteAction);
  }

  return wrapped;
}
