import type { Content } from "@prismicio/client";
import { LOCAL_PAGE_REGISTRY } from "@/data/fizziLocalContent";
import { createClient } from "@/prismicio";

export type ContentSourceMode = "local" | "prismic-with-local-fallback";

export interface ContentResolutionResult {
  document: Content.PageDocument;
  source: "local" | "prismic";
}

export function resolveContentSourceMode(): ContentSourceMode {
  return process.env.USE_PRISMIC_REMOTE === "1"
    ? "prismic-with-local-fallback"
    : "local";
}

export function getLocalPageDocument(
  uid: string,
): Content.PageDocument | null {
  return LOCAL_PAGE_REGISTRY[uid] ?? null;
}

export function listLocalPageUids(): string[] {
  return Object.keys(LOCAL_PAGE_REGISTRY);
}

/**
 * Resolves page documents cleanly offline by default while keeping Prismic
 * integration available when explicitly enabled via USE_PRISMIC_REMOTE=1.
 */
export async function getPageDocument(
  uid: string,
): Promise<ContentResolutionResult> {
  const mode = resolveContentSourceMode();

  if (mode === "prismic-with-local-fallback") {
    try {
      const client = createClient();
      const doc = await client.getByUID("page", uid);
      return { document: doc, source: "prismic" };
    } catch {
      const fallback = getLocalPageDocument(uid);
      if (fallback) {
        return { document: fallback, source: "local" };
      }
      throw new Error(`Page "${uid}" not found in Prismic or local registry.`);
    }
  }

  const localDoc = getLocalPageDocument(uid);
  if (!localDoc) {
    throw new Error(`Page "${uid}" not found in local content registry.`);
  }
  return { document: localDoc, source: "local" };
}
