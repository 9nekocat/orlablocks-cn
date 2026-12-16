import { useState } from "react";
import type { PanelProps } from "../api";
import { codexSettings } from "./settings";

const reasons: Record<string, string> = {
  conflict: "A different or disabled orlablocks entry exists. Review it in Codex settings.",
  invalid: "The existing Codex TOML could not be parsed. No changes were made.",
  stale: "The service port changed. Wait for the control panel to refresh.",
  changed: "Another program changed the configuration. Retry after saving it.",
};

export function CodexPanel(props: PanelProps) {
  return <Connection key={props.port} {...props} />;
}

function Connection({ port, surface, tr }: PanelProps) {
  const [result, setResult] = useState<{ error?: boolean; text: string }>();
  const [busy, setBusy] = useState(false);
  const native = surface === "control" && "__TAURI_INTERNALS__" in window;
  if (!port) return <section className="ob-plugin-panel"><b>Codex MCP</b><p>{tr("Start the server to connect Codex.")}</p></section>;
  const config = codexSettings(port);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ text: tr("Copied") });
    } catch {
      setResult({ error: true, text: tr("Select the text above and copy it manually.") });
    }
  }
  async function register() {
    setBusy(true);
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const changed = await invoke<boolean>("install_codex_mcp", { port });
      setResult({ text: tr(changed ? "Saved. Restart Codex and check /mcp." : "Already configured. Check /mcp in Codex.") });
    } catch (error) {
      setResult({ error: true, text: tr(reasons[String(error)] ?? "Could not update the Codex settings. Check file permissions.") });
    } finally {
      setBusy(false);
    }
  }
  return <section className="ob-plugin-panel" aria-label="Codex MCP">
    <b>Codex MCP</b> · Streamable HTTP
    <p>{native ? tr("Register the active URL in your user Codex config.toml.") :
      tr("In Codex settings, add a Streamable HTTP server named orlablocks or use the CLI.")}</p>
    <pre>{config.url}</pre>
    <div className="ob-actions">
      {native && <button type="button" className="ob-apply" disabled={busy} onClick={register}>
        {busy ? tr("Saving…") : tr("Configure Codex")}
      </button>}
      <button type="button" onClick={() => copy(config.url)}>{tr("Copy URL")}</button>
    </div>
    <details>
      <summary>{tr("Manual setup")}</summary>
      <pre>{config.command}</pre>
      <pre>{config.toml}</pre>
      <div className="ob-actions">
        <button type="button" onClick={() => copy(config.command)}>{tr("Copy command")}</button>
        <button type="button" onClick={() => copy(config.toml)}>{tr("Copy TOML")}</button>
      </div>
      <p>{tr("Use one method only. If orlablocks is already listed, check its URL before changing it.")}</p>
    </details>
    {result && <p role={result.error ? "alert" : "status"}>{result.text}</p>}
  </section>;
}
