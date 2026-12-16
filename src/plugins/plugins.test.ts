import { expect, it } from "vitest";
import { createHost, savedPreferences } from "./api";
import zh from "./zh-cn/plugin";
import { codexSettings } from "./codex-mcp/settings";
import { registerLocalServer } from "./codex-mcp/register";

const panel = { ...zh, id: "codex-mcp", language: undefined, Panel: () => null };

it("uses the bundled locale and falls back without touching user names", () => {
  const { tr, code } = createHost([zh, panel], {});
  expect(code).toBe("zh-CN");
  expect(tr("New project")).toBe("新建项目");
  expect(tr("by {0}", "New project")).toContain("New project");
  expect(tr("custom {0} {1}", "$&", 0)).toBe("custom $& 0");
  expect(tr("constructor")).toBe("constructor");
});

it("treats plugin preferences independently and ignores malformed data", () => {
  const prefs = savedPreferences('{"zh-cn":false,"codex-mcp":"false","__proto__":true}');
  const host = createHost([zh, panel], prefs);
  expect(host.tr("Plugins")).toBe("Plugins");
  expect(host.code).toBe("en");
  expect(host.enabled[panel.id]).toBe(true);
  expect(createHost([zh, panel], { "codex-mcp": false }).enabled[panel.id]).toBe(false);
  for (const raw of ["invalid", "null", "[]", null]) {
    expect(Object.keys(savedPreferences(raw))).toEqual([]);
  }
});

it("rejects invalid IDs, incompatible API versions and duplicate registrations", () => {
  const v2 = JSON.parse(JSON.stringify({ ...zh, id: "old", apiVersion: 2 }));
  const host = createHost([zh, zh, { ...zh, id: "__proto__" }, v2], {});
  expect(host.rejected).toEqual([zh.id, "__proto__", "old"]);
  expect(host.plugins).toEqual([zh]);
});

it("activates at most one locale and honors an explicit selection", () => {
  const second = { ...zh, id: "other", language: { code: "other", messages: {} } };
  expect(createHost([zh, second], {}).enabled.other).toBe(false);
  expect(createHost([zh, second], { "zh-cn": false }).code).toBe("other");
});

it("preserves every interpolation token in Simplified Chinese", () => {
  for (const [key, value] of Object.entries(zh.language.messages)) {
    expect((value.match(/\{\d+\}/g) ?? []).sort()).toEqual((key.match(/\{\d+\}/g) ?? []).sort());
  }
});

it("uses the active port consistently in CLI and TOML", () => {
  const config = codexSettings(5171);
  expect(config.url).toBe("http://127.0.0.1:5171/mcp");
  expect(config.command).toBe("codex mcp add orlablocks --url " + config.url);
  expect(config.toml).toBe('[mcp_servers.orlablocks]\nurl = "' + config.url + '"');
  for (const n of [0, -1, 1.2, NaN, Infinity, 65536]) expect(() => codexSettings(n)).toThrow();
});

it("checks the Codex entry before and after writing, and is idempotent", () => {
  const calls: string[][] = [];
  const servers = [{ name: "other", transport: { type: "stdio", url: "" } }];
  function run(args: string[]) {
    calls.push(args);
    if (args[1] === "get") {
      const server = servers.find(s => s.name === args[2]);
      return server ? JSON.stringify(server) : null;
    }
    servers.push({ name: args[2], transport: { type: "streamable_http", url: args[4] } });
    return "";
  }
  expect(registerLocalServer(5171, run)).toBe(true);
  expect(registerLocalServer(5171, run)).toBe(false);
  expect(calls.map(args => args[1])).toEqual(["get", "add", "get", "get"]);
  expect(calls[0]).toEqual(["mcp", "get", "orlablocks", "--json"]);
  expect(calls[1]).toEqual(["mcp", "add", "orlablocks", "--url", "http://127.0.0.1:5171/mcp"]);
  expect(() => registerLocalServer(5170, run)).toThrow();
  expect(calls.length).toBe(5);
});

it("leaves existing custom and disabled entries alone and rejects unsuccessful writes", () => {
  for (const existing of [{ transport: { type: "stdio" } }, {
    enabled: false, transport: { type: "streamable_http", url: codexSettings(5170).url },
  }]) {
    let calls = 0;
    expect(() => registerLocalServer(5170, () => {
      calls++;
      return JSON.stringify({ name: "orlablocks", ...existing });
    })).toThrow();
    expect(calls).toBe(1);
  }
  expect(() => registerLocalServer(5170, () => "[]")).toThrow();
  expect(() => registerLocalServer(5170, () => "{}")).toThrow();
  expect(() => registerLocalServer(5170, () => null)).toThrow("写入后未能确认");
});
