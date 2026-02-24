import { readFile } from "node:fs/promises";
import type { FeedMapping } from "./types.ts";

export async function loadFeedMapping(path: string): Promise<FeedMapping> {
  const content = await readFile(path, "utf8");
  return JSON.parse(content) as FeedMapping;
}

export function mapField(record: Record<string, string>, aliases: string[]): string {
  for (const alias of aliases) {
    const value = record[alias];
    if (value !== undefined && value !== "") {
      return value;
    }
  }
  return "";
}

export function splitImages(raw: string): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(/[;,|]/)
    .map((value) => value.trim())
    .filter(Boolean);
}
