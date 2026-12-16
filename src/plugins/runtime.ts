import { createHost, savedPreferences, storageKey, type Plugin } from "./api";

// Same entry point in both Vite apps. Only code present at build time is discoverable.
const entries = import.meta.glob<Plugin>("./*/plugin.ts", { eager: true, import: "default" });
let stored: string | null = null;
try { stored = localStorage.getItem(storageKey); } catch { /* storage is optional */ }
export const host = createHost(Object.values(entries), savedPreferences(stored));
export const tr = host.tr;
if (typeof document !== "undefined") document.documentElement.lang = host.code;
