/** All output targets the local, stateless Streamable HTTP endpoint. */
export function codexSettings(port: number) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new RangeError("Invalid port");
  const url = "http://127.0.0.1:" + port + "/mcp";
  return {
    url,
    command: "codex mcp add orlablocks --url " + url,
    toml: '[mcp_servers.orlablocks]\nurl = "' + url + '"',
  };
}
