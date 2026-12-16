import { spawnSync } from "node:child_process";
import pkg from "../package.json" with { type: "json" };
import { homedir } from "node:os";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { codexSettings } from "../src/plugins/codex-mcp/settings";
import { registerLocalServer } from "../src/plugins/codex-mcp/register";

// Read user-level settings outside the checkout. Its own .codex/config.toml may override the port.
// Arguments are fixed tokens and a loopback URL containing only a validated integer.
function runCodex(args: string[]) {
  const windows = process.platform === "win32";
  const result = spawnSync(windows ? "cmd.exe" : "codex",
    windows ? ["/d", "/s", "/c", "codex " + args.join(" ")] : args,
    { cwd: homedir(), encoding: "utf8", timeout: 60000, windowsHide: true });
  // Only a confirmed missing entry permits a write. A broken config must stay untouched.
  if (!result.error && result.status === 1 && args[1] === "get" &&
      result.stderr.trim().endsWith("No MCP server named 'orlablocks' found.")) return null;
  if (result.error || result.status !== 0) {
    throw new Error("Codex CLI 执行失败。请检查 codex mcp get orlablocks --json 和用户配置。");
  }
  return result.stdout;
}

async function setup() {
  const port = Number(process.argv[2] ?? 5170);
  const { url } = codexSettings(port);
  const client = new Client({ name: "orlablocks-setup", version: pkg.version });
  const transport = new StreamableHTTPClientTransport(new URL(url), {
    requestInit: { redirect: "error" },
  });
  try {
    await client.connect(transport, { timeout: 8000 });
    if (client.getServerVersion()?.name !== "orlablocks") throw new Error("此端口并非 OrlaBlocks 服务。");
    const { tools } = await client.listTools(undefined, { timeout: 8000 });
    if (!["get_scene", "get_guide", "render_view"].every(name => tools.some(tool => tool.name === name))) {
      throw new Error("OrlaBlocks 工具列表不完整，请检查服务版本。");
    }
  } finally {
    await client.close();
  }
  const changed = registerLocalServer(port, runCodex);
  console.log(changed ? "已配置 Codex，请重启 Codex。" : "Codex 配置已匹配。", url);
}

setup().catch(error => {
  console.error("未能确认 OrlaBlocks 连接。", (error as Error).message);
  process.exitCode = 1;
});
