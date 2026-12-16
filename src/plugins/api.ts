import type { ComponentType } from "react";

export type Translator = (source: string, ...values: (string | number)[]) => string;
export type Surface = "editor" | "control";
export interface PanelProps {
  surface: Surface;
  /** Null while the service is starting or stopped. Never assume the requested port was available. */
  port: number | null;
  tr: Translator;
}

/** Trusted, bundled extensions. Panels mount only when enabled and use React for cleanup. */
export interface Plugin {
  apiVersion: 1;
  id: string;
  name: string;
  description: string;
  version: string;
  defaultEnabled?: boolean;
  language?: { code: string; messages: Readonly<Record<string, string>> };
  Panel?: ComponentType<PanelProps>;
}

export type Preferences = Record<string, boolean>;
export const storageKey = "orlablocks.plugins.v1";

export function savedPreferences(raw: string | null): Preferences {
  const result: Preferences = Object.create(null);
  try {
    const parsed = JSON.parse(raw ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value === "boolean") result[key] = value;
      }
    }
  } catch { /* Invalid browser state should not block opening a project. */ }
  return result;
}

export function createHost(entries: readonly Plugin[], saved: Preferences) {
  const byId = new Map<string, Plugin>();
  const rejected: string[] = [];
  const enabled: Preferences = Object.create(null);
  let language: Plugin["language"];
  for (const p of entries) {
    if (!p || p.apiVersion !== 1 || typeof p.id !== "string" || !/^[a-z][a-z0-9-]*$/.test(p.id) ||
        byId.has(p.id) || typeof p.name !== "string" || !p.name || typeof p.description !== "string" ||
        typeof p.version !== "string" || !p.version || (!p.Panel && !p.language) ||
        (p.language && (typeof p.language.code !== "string" || !p.language.code || !p.language.messages ||
          typeof p.language.messages !== "object" || Array.isArray(p.language.messages) ||
          Object.values(p.language.messages).some(message => typeof message !== "string")))) {
      rejected.push(typeof p?.id === "string" ? p.id : "?");
      continue;
    }
    byId.set(p.id, p);
    enabled[p.id] = Object.hasOwn(saved, p.id) ? saved[p.id] : p.defaultEnabled === true;
    if (enabled[p.id] && p.language) {
      if (language) enabled[p.id] = false;
      else language = p.language;
    }
  }
  const plugins = Array.from(byId.values());
  const messages: Readonly<Record<string, string>> = language?.messages ?? {};
  const tr: Translator = (source, ...values) => {
    const value = Object.hasOwn(messages, source) ? messages[source] : source;
    return values.length ? value.replace(/\{(\d+)\}/g, (token, index) => String(values[Number(index)] ?? token)) : value;
  };
  return { plugins, rejected, enabled, tr, code: language?.code ?? "en" };
}
