import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * Statically-mapped lazy imports voor MDX chapter content.
 * Turbopack handelt deze imports af op build-time.
 */
const CHAPTER_LOADERS: Record<string, () => Promise<{ default: ComponentType }>> = {
  h01: () => import("./h01.mdx"),
  h02: () => import("./h02.mdx"),
  h03: () => import("./h03.mdx"),
  h04: () => import("./h04.mdx"),
  h05: () => import("./h05.mdx"),
  h06: () => import("./h06.mdx"),
  h07: () => import("./h07.mdx"),
  h08: () => import("./h08.mdx"),
  h09: () => import("./h09.mdx"),
  h10: () => import("./h10.mdx"),
  h11: () => import("./h11.mdx"),
  h12: () => import("./h12.mdx"),
  h13: () => import("./h13.mdx"),
  h14: () => import("./h14.mdx"),
  h15: () => import("./h15.mdx"),
  h16: () => import("./h16.mdx"),
  h17: () => import("./h17.mdx"),
  h18: () => import("./h18.mdx"),
};

export function loadChapterContent(id: string): ComponentType | null {
  const loader = CHAPTER_LOADERS[id];
  if (!loader) return null;
  return dynamic(loader);
}
