import { codexSettings } from "./settings";

type Run = (args: string[]) => string | null;
export function registerLocalServer(port: number, run: Run): boolean {
  const { url } = codexSettings(port);
  function configured() {
    const response = run(["mcp", "get", "orlablocks", "--json"]);
    if (response === null) return false;
    const entry = JSON.parse(response);
    if (entry?.name !== "orlablocks") throw new Error("Unexpected Codex MCP entry");
    if (entry.enabled === false || entry.transport?.url !== url || entry.transport?.type !== "streamable_http") {
      throw new Error("Codex 中已有不同或已禁用的 orlablocks 配置，请先检查该条目。");
    }
    return true;
  }
  if (configured()) return false;
  run(["mcp", "add", "orlablocks", "--url", url]);
  if (!configured()) throw new Error("写入后未能确认 orlablocks 的配置。");
  return true;
}
