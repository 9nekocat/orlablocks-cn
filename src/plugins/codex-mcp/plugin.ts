import type { Plugin } from "../api";
import { CodexPanel } from "./CodexPanel";

export default {
  id: "codex-mcp",
  name: "Codex MCP",
  description: "Connect Codex to the local editor. Disabling this panel keeps your Codex configuration.",
  apiVersion: 1,
  version: "1.0.0",
  defaultEnabled: true,
  Panel: CodexPanel,
} satisfies Plugin;
