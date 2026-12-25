"use client";
import { placeStore } from "@/lib/scene";
import { useStore } from "@/lib/store";

/** Name of the place the map is showing. */
export function Place({ initial }: { initial: string }) {
  return <span className="place wide-only">{useStore(placeStore) ?? initial}</span>;
}
