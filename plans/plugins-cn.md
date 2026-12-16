# OrlaBlocks CN plugins

## Scope

Let a level designer switch the UI language and connect Codex to the existing scene server. Preserve scene data, undo history, MCP tool names, server-side guides and the export format. Keep native file access out of the editor's HTTP API.

## Add a plugin

Add `src/plugins/<id>/plugin.ts` and rebuild both Vite applications. IDs start with a lowercase letter and contain lowercase letters, digits and hyphens. This example contributes a panel that displays the current endpoint port.

```ts
import type { Plugin } from "../api";

export default {
  apiVersion: 1,
  id: "port-info",
  name: "Service port",
  version: "1.0.0",
  description: "Shows the current port.",
  defaultEnabled: false,
  Panel: ({ port }) => port == null ? null : String(port),
} satisfies Plugin;
```

Plugin modules are trusted application code. Vite imports them eagerly. Keep module initialization side-effect free. Put side effects inside the React panel with cleanup on unmount. The editor mounts panels when the plugin dialog is open. The Control Panel mounts them in the agents tab. Props include `surface`, the active `port` or null, and `tr`. A render error is contained per panel. A module that fails during import can still prevent startup. Remote script loading and installation of arbitrary ZIPs are outside this API.

For a language, follow `src/plugins/zh-cn/plugin.ts`. Set `language.code` and `language.messages`, using the English UI text as keys. Numbered placeholders are substituted after lookup. Do not translate user-authored text, keys sent to the server, or saved scene IDs. Only one language can be active. Disabling all language plugins restores English. Settings are written to `orlablocks.plugins.v1` only on explicit apply.

## Codex connection

- The editor can copy settings. It cannot edit client files. The native command checks the requested port against a live child. That child announces its bound port on stdout after listening, including when the requested port was busy.
- The native writer uses `CODEX_HOME/config.toml` or `~/.codex/config.toml`. It merges a normal TOML table, verifies the result, rechecks for concurrent changes and replaces through a temporary file. It only changes a previous URL when the entry contains a single local URL. An existing custom or disabled entry needs manual review if it conflicts.
- `npm run codex:setup -- 5170` verifies the local MCP server and tools before calling the installed Codex CLI from the home directory. The CLI path refuses to replace any other URL. Use the actual displayed port. A project-level setting can take priority over the user setting.
- The two setup paths are alternatives. Disabling the extension leaves the server, scene data and Codex user settings intact. To disconnect an entry you added, use Codex settings or `codex mcp remove orlablocks`. Check for a separate project-level entry.

## Progress

- Added the plugin host and settings UI in `src/plugins`, a Simplified Chinese dictionary shared by both surfaces, and UI-only formatting for the shared node and layout summaries. Some low-level diagnostics and operation descriptions still use the original English.
- Added Codex setup in the desktop app and source checkout, and made the development command portable to Windows. The bundled desktop server and control panel must be built together.
- 2026-12-16 · Windows x64 v1.1.0. The CLI now queries only the named entry with `codex mcp get orlablocks --json`. Enumerating all MCP servers took longer than the original timeout. The bundled server includes its own ES module declaration. The Windows installer uses a separate OrlaBlocks CN application identifier. Set `ORLABLOCKS_HOME` to an absolute scratch directory for an isolated desktop config, log and default data folder. Set `CODEX_HOME` separately for registration tests.
- Verification used Node 24.14.1 and Rust 1.100.0 on Windows. The locked dependency install, typecheck, 655 Vitest tests, production build, two default Rust tests and three portable Rust tests passed. NSIS archive validation passed. All 32 server and editor files and the Node binary matched in the unpacked installer and portable runtime.
- Both packaged apps served the production editor. The installer payload bound a fallback port when its requested port was busy. Both exposed 27 MCP tools. A scratch project passed guide and scene reads, box creation, undo, redo, reopening and GLB export. The portable editor rendered the box, switched between Chinese and English, retained Chinese names and hid the disabled MCP panel. The desktop button and CLI each registered twice in temporary homes and kept another server intact. The CLI rejected invalid TOML and an existing different address.

## Remaining verification

1. Run the interactive install and uninstall cycle on a clean Windows machine. The release check ran the extracted application directly.
2. Review shortcuts, library references, Inspector, Walk, shots and translated strings with a level designer. Try Escape in the dialog.
3. Check the stopped-service state and conflicting settings through the desktop UI. Native conflict handling is covered by Rust tests.
4. macOS packaging and visual acceptance are outside this Windows release.
