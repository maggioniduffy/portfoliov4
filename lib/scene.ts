import { DEFAULT_ROLE, type Role } from "@/content/roles";
import { createStore } from "./store";

/** Role selected in the timeline. */
export const roleStore = createStore<Role["id"]>(DEFAULT_ROLE);
/** Layer of the stack under the pointer or focus, and the one kept by a click. -1 is none. */
export const layerStore = createStore({ hover: -1, locked: -1 });
/** Place named in the corner of the map; null shows the default. */
export const placeStore = createStore<string | null>(null);
