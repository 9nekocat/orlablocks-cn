//! Desktop-only. The browser has no API for writing Codex settings.
use std::fs;
use std::io::{ErrorKind, Write};
use std::path::Path;
use tempfile::NamedTempFile;
use toml_edit::{value, Document, Item, Table};

fn merge(input: &str, port: u16) -> Result<Option<String>, &'static str> {
    if port == 0 { return Err("stale"); }
    let mut doc = input.parse::<Document>().map_err(|_| "invalid")?;
    let root = doc.as_table_mut();
    if !root.contains_key("mcp_servers") {
        let mut parent = Table::new();
        parent.set_implicit(true);
        root.insert("mcp_servers", Item::Table(parent));
    }
    let servers = root["mcp_servers"].as_table_mut().ok_or("conflict")?;
    let url = format!("http://127.0.0.1:{port}/mcp");
    if let Some(entry) = servers.get_mut("orlablocks") {
        let entry = entry.as_table_mut().ok_or("conflict")?;
        let old = entry.get("url").and_then(Item::as_str).ok_or("conflict")?;
        if entry.contains_key("command") || entry.get("enabled").and_then(Item::as_bool) == Some(false) {
            return Err("conflict");
        }
        if old == url { return Ok(None); }
        // Only migrate the minimal entry we generate. Do not redirect custom headers or auth.
        if entry.len() != 1 || old.strip_prefix("http://127.0.0.1:")
            .and_then(|s| s.strip_suffix("/mcp")).and_then(|s| s.parse::<u16>().ok()).is_none() {
            return Err("conflict");
        }
        let decor = entry["url"].as_value().ok_or("conflict")?.decor().clone();
        let mut next = toml_edit::Value::from(url);
        *next.decor_mut() = decor;
        entry.insert("url", Item::Value(next));
    } else {
        let mut table = Table::new();
        table.insert("url", value(url));
        servers.insert("orlablocks", Item::Table(table));
    }
    let output = doc.to_string();
    // Check that a second pass will be a no-op before replacing any file.
    let parsed = output.parse::<Document>().map_err(|_| "invalid")?;
    if parsed["mcp_servers"]["orlablocks"]["url"].as_str() != Some(format!("http://127.0.0.1:{port}/mcp").as_str()) {
        return Err("invalid");
    }
    Ok(Some(output))
}

fn read(path: &Path) -> Result<Option<String>, &'static str> {
    match fs::symlink_metadata(path) {
        Ok(meta) if !meta.is_file() => Err("conflict"),
        Ok(_) => fs::read_to_string(path).map(Some).map_err(|_| "io"),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(None),
        Err(_) => Err("io"),
    }
}

fn update(dir: &Path, port: u16) -> Result<bool, &'static str> {
    let path = dir.join("config.toml");
    let before = read(&path)?;
    let Some(content) = merge(before.as_deref().unwrap_or(""), port)? else { return Ok(false) };
    fs::create_dir_all(dir).map_err(|_| "io")?;
    let mut temp = NamedTempFile::new_in(dir).map_err(|_| "io")?;
    temp.write_all(content.as_bytes()).map_err(|_| "io")?;
    temp.as_file().sync_all().map_err(|_| "io")?;
    if read(&path)? != before { return Err("changed"); }
    if before.is_some() {
        temp.persist(&path).map_err(|_| "io")?;
    } else {
        temp.persist_noclobber(&path).map_err(|_| "changed")?;
    }
    Ok(true)
}

pub fn install(port: u16) -> Result<bool, &'static str> {
    let dir = std::env::var_os("CODEX_HOME").filter(|s| !s.is_empty())
        .map(std::path::PathBuf::from)
        .or_else(|| dirs::home_dir().map(|p| p.join(".codex"))).ok_or("io")?;
    if !dir.is_absolute() { return Err("io"); }
    update(&dir, port)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn preserves_other_servers_and_is_idempotent() {
        let dir = tempfile::tempdir().unwrap();
        let path = dir.path().join("config.toml");
        let initial = "# retain\nmodel = 'demo'\n[mcp_servers.other]\ncommand = 'other'\n";
        fs::write(&path, initial).unwrap();
        assert_eq!(update(dir.path(), 5170), Ok(true));
        assert_eq!(update(dir.path(), 5170), Ok(false));
        assert_eq!(update(dir.path(), 5171), Ok(true));
        let text = fs::read_to_string(path).unwrap();
        assert!(text.contains(initial));
        assert!(text.contains("127.0.0.1:5171/mcp"));
        assert!(!text.contains("5170"));
    }
    #[test]
    fn does_not_overwrite_conflicts_or_invalid_toml() {
        for text in ["[broken", "[mcp_servers.orlablocks]\ncommand='different'",
          "[mcp_servers.orlablocks]\nurl='https://example.org/mcp'",
          "[mcp_servers.orlablocks]\nurl='http://127.0.0.1:5170/mcp'\nenabled=false",
          "[mcp_servers.orlablocks]\nurl='http://127.0.0.1:5170/mcp'\nbearer_token_env_var='EXAMPLE'"] {
            assert!(merge(text, 5171).is_err());
        }
        let first = merge("", 5170).unwrap().unwrap();
        assert_eq!(merge(&first, 5170), Ok(None));
    }
}
