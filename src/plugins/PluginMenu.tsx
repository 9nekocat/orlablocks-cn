import { Component, useRef, useState, type ReactNode } from "react";
import { Puzzle, X } from "lucide-react";
import { storageKey, type PanelProps, type Preferences } from "./api";
import { host, tr } from "./runtime";
import "./plugins.css";

type Placement = Omit<PanelProps, "tr">;

class PanelBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p role="alert">{tr("This plugin failed to load.")}</p> : this.props.children;
  }
}

export function PluginPanels(props: Placement) {
  return host.plugins.map(({ id, Panel }) => host.enabled[id] && Panel ?
    <PanelBoundary key={id}><Panel {...props} tr={tr} /></PanelBoundary> : null);
}

// Use a native modal so it also stacks above the welcome screen. Don't remount the
// editor while users change checkboxes: applying preferences is an explicit reload.
export function PluginMenu(props: Placement) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Preferences>(host.enabled);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const changed = host.plugins.some(p => draft[p.id] !== host.enabled[p.id]);
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      location.reload();
    } catch { setError(true); }
  }
  return <>
    <button type="button" className="ob-plugins-trigger" aria-haspopup="dialog" title={tr("Plugins")}
      aria-label={tr("Plugins")} onClick={() => {
        setDraft(host.enabled);
        setError(false);
        setOpen(true);
        dialog.current?.showModal();
      }}>
      <Puzzle size={15} /> <span>{tr("Plugins")}</span>
    </button>
    <dialog ref={dialog} aria-label={tr("Plugins")} className="ob-plugins"
      onClose={() => setOpen(false)} onKeyDown={e => e.stopPropagation()}
      onKeyUp={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
      <div className="ob-plugin-heading">
        <strong>{tr("Plugins")}</strong>
        <button type="button" aria-label={tr("Close")} onClick={() => dialog.current?.close()}><X size={16} /></button>
      </div>
      {host.rejected.length > 0 && <p role="alert">{tr("Skipped invalid or duplicate plugins")} · {host.rejected.join(", ")}</p>}
      {host.plugins.map(p => <label key={p.id} className="ob-plugin-choice">
        <input type="checkbox" checked={draft[p.id]} onChange={e => {
          const next = { ...draft, [p.id]: e.target.checked };
          if (e.target.checked && p.language) {
            for (const other of host.plugins) if (other.language && p.id !== other.id) next[other.id] = false;
          }
          setDraft(next);
        }}/>
        <span><b>{tr(p.name)}</b> <small>v{p.version}</small><br/>{tr(p.description)}</span>
      </label>)}
      <p>{tr("Settings apply to this window’s origin. Finish edits before reloading.")}</p>
      {error && <p role="alert">{tr("Cannot save plugin settings in this browser.")}</p>}
      <button className="ob-apply" type="button" disabled={!changed} onClick={save}>{tr("Apply and reload")}</button>
      {open && props.surface === "editor" && <PluginPanels {...props} />}
    </dialog>
  </>;
}
