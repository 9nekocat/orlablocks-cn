<p align="center"><img src="src/assets/orla_blocks_icon.png" width="128" alt="OrlaBlocks icon" /></p>

# OrlaBlocks CN

这是 [OrlaBlocks](https://github.com/orlax/orlablocks) 的简体中文分支。2026 年 12 月 16 日发布的 v1.1.0 增加了插件管理、简体中文界面和 Codex MCP 配置。

[下载 Windows x64 免安装版](https://github.com/9nekocat/orlablocks-cn/releases/download/v1.1.0/Orlablocks_1.1.0_x64_portable.exe) · [下载安装版](https://github.com/9nekocat/orlablocks-cn/releases/download/v1.1.0/Orlablocks_1.1.0_x64-setup.exe) · [发布记录和 SHA-256](https://github.com/9nekocat/orlablocks-cn/releases/latest)

两个版本都内置 Node.js，任选一个即可。桌面版需要 WebView2。安装版使用独立的应用名 **OrlaBlocks CN**，默认沿用原版关卡目录。请先关闭使用同一数据目录的原版控制面板，再打开中文版。两个 Windows 包均未签名。

## 简体中文与 Codex MCP

这个分支默认开启简体中文和 Codex MCP。项目选择页、编辑器左上角、桌面控制面板都能打开 **插件**。取消勾选简体中文，点击 **应用并重新加载** 即可恢复英文。先提交尚在输入的文字。不同端口、浏览器和桌面窗口分别保存设置。

**桌面版**　打开控制面板，等状态显示“运行中”，进入 **连接智能体 → Codex MCP → 配置 Codex**。插件将实际监听的本机端口写入用户级配置。遇到已禁用的服务或自定义地址冲突会停止。停用插件只隐藏入口，保留 Codex 配置和原有的场景服务。连接期间请保持控制面板运行。

**从源码运行**　使用近期的 Node.js 22 或更新版本。在仓库根目录打开终端运行以下命令。

```sh
npm ci
npm run dev
```

在浏览器打开终端显示的地址，保持服务运行。如果本机有 Codex CLI，在仓库根目录的另一个终端执行下列命令。将 5170 换成实际端口。

```sh
npm run codex:setup -- 5170
```

脚本连接本机 MCP，核对服务名和工具清单，检查用户配置，按需注册并回读。也可以打开网页版 **插件 → Codex MCP** 复制地址、命令或 TOML，选择一种配置方式即可。重启 Codex 后用 `/mcp` 查看 `orlablocks`。在受信任的本仓库内工作时，项目的 `.codex/config.toml` 默认指向 5170。若使用其他端口，请同步调整该文件并重连。

**第一次协作**　先打开一个测试场景，在 Codex 中输入“请用 orlablocks 读取当前场景和设计指南，告诉我场景名、选中对象和坐标约定，先不要修改场景。”确认双方看到同一场景后再让它搭建白模。编辑器与 Codex 共用撤销记录。

[插件接口、开发示例与验证清单](plans/plugins-cn.md)

A 3D blockout editor for game levels, built to be co-edited by a human and an AI agent.

The human draws in a browser editor. The agent (Claude Code, or any MCP client) reads and edits the same scene through an MCP server. Both share one undo history. Beyond geometry, a scene carries **semantics**: descriptions, notes, tags, skills and a design guide. These tell the agent what the level is for, not just where things are.

## What's in it

- **Shapes**: boxes, cylinders, free-forms (bezier outlines), ramps and stairs, lines (annotations).
- **Kinds**: every closed shape is a *room* (hollow, with walls), a *volume* (solid, with optional taper, bevel and tilt) or a *hole* (cuts doors, windows and floor openings out of nearby shapes).
- **Groups** with descriptions. **Entities** (prefabs) with instances that follow their definition.
- **Notes**: post-its pinned in the scene, marked open or done. Open notes tell the agent what the human wants.
- **Library** (per project): `#tags` (properties), `@skills` (player abilities) and a markdown **design guide** (taste, game facts, house rules).
- **Projects → scenes**, saved to disk on every edit.
- **Export to Unity**, kept in sync as you keep designing, or to a `.glb` for Blender and other tools.

## Download

This fork ships Windows x64 binaries in the [latest release](https://github.com/9nekocat/orlablocks-cn/releases/latest). Node.js is bundled.

### macOS

For macOS, build the app from source as described below. Open the resulting `.dmg` and drag **Orlablocks** to Applications.

- **Not notarized yet**, so the first launch says Apple can't verify it. Click **Done**, then open **System Settings → Privacy & Security**, scroll down to *"Orlablocks" was blocked* and click **Open Anyway** (once; after that it opens normally). Or, in Terminal: `xattr -dr com.apple.quarantine /Applications/Orlablocks.app`.

### Windows

- **`Orlablocks_<version>_x64_portable.exe`**: a single file, no install. Put it anywhere (Downloads, a USB stick) and double-click it. The first start unpacks its server to `%LOCALAPPDATA%\Orlablocks\runtime\`, so it takes a few seconds; later starts are instant.
- **`Orlablocks_<version>_x64-setup.exe`**: a normal installer, with a Start menu entry and an uninstaller.
- **Not signed yet**, so SmartScreen says "Windows protected your PC": click **More info**, then **Run anyway**.
- The window needs Microsoft **WebView2**, which Windows 11 has and Windows 10 gets with its updates. If it's missing, the portable `.exe` says so and links to Microsoft's download; the installer adds it.

### The Control Panel

The app opens the **Control Panel**: it runs the server in the background, picks your data folder (`~/Documents/Orlablocks` by default), opens the editor in your browser, and connects your agent (one click for Claude Desktop, a command to copy for Claude Code, a config snippet for Cursor, Windsurf and Antigravity). It also installs the **Orlablocks skill** ([`skills/orlablocks/SKILL.md`](skills/orlablocks/SKILL.md)), which teaches an agent how to design with it. Quitting the Control Panel stops the server.

## Run from source

Requires Node 22+.

```sh
npm install
npm run dev          # editor, WebSocket and MCP on http://127.0.0.1:5170
```

Open http://127.0.0.1:5170 and create a project.

Data is saved in `./data` (or set `DATA_DIR`). A lock file stops two servers from sharing one folder.

## Use with Claude Code

`.mcp.json` registers the `orlablocks` MCP server (`http://127.0.0.1:5170/mcp`).

1. Start the server first.
2. Run `claude` in the repo. If the server shows as failed, run `/mcp` to reconnect.
3. Ask for a layout. The agent reads the scene (`get_scene`, `find_nodes`, `get_guide design`) and edits it (`draw_shapes`, `update_nodes`, `move_nodes`, `mirror_nodes`, `make_entity`, ...). Changes appear in the editor live.

Selecting nodes in the editor tells the agent what "this" means.

## Export to Unity and Blender

The top bar's **Export** button has two tabs:

- **Unity:** choose a folder next to your Unity project's `Assets/` (not inside it). Each scene exports into a folder of its own there. Export now, or turn on **Export this scene on every step**. The agent can export too (`export_scene`), but only into the folder you chose.
- **3D file (.glb):** saves the scene as one glTF binary, which Blender, Godot and most 3D tools open. It keeps the groups, names, and palette colors, and instances share their entity's meshes.

On the Unity side (Unity 6, URP), copy [`unity/Orlablocks`](unity/Orlablocks) into your project's `Assets/`. Then choose **GameObject → Orlablocks Level** and pick a scene's export folder. The level is built as a blockout:

- one GameObject per shape, with its holes cut, a collider, and matte materials with the 1 m tile;
- entities as prefabs, with their instances as prefab instances;
- notes and lines as editor-only gizmos.

Syncing again changes only what changed in orlablocks:

- **What you add in Unity stays.** Anything you move there is left alone until you revert or claim it, and a claimed object is yours for good.
- **Mappings** turn an entity into your own prefab, a tag into a layer or components, and a color into your materials.
- The built-in **`#no-collisions`** tag leaves decoration without colliders.

[`unity/Orlablocks/README.md`](unity/Orlablocks/README.md) has the details, and [`plans/15-unity-export`](plans/15-unity-export) the design.

## Editor keys

| Key | Tool | | Key | Action |
|---|---|---|---|---|
| `V` | Select | | `⌘Z` / `⇧⌘Z` | Undo / redo |
| `H` | Hand (or hold `Space`) | | `⌘G` / `⇧⌘G` | Group / ungroup |
| `B` | Box | | `⌘C` `⌘X` `⌘V` | Copy / cut / paste |
| `C` | Cylinder | | `⇧X` / `⇧Z` | Mirror on x / z |
| `P` | Pen (free-form) | | `I` | Isolate selection |
| `L` | Line | | `Delete` | Remove |
| `R` | Ramp / stairs | | `Esc` | Deselect / exit |
| `N` | Note | | | |

Units are meters. Y is up. North is −z.

## Develop

```sh
npm test             # unit tests
npm run typecheck
```

- `src/shared/`: types, schemas, geometry, meshes.
- `src/server/`: scene store, history, persistence, MCP and WebSocket.
- `src/web/`: React + three.js editor.
- `src/ui/`: the theme, fonts and wordmark shared by the editor and the Control Panel.
- `src/control-panel/` and `src-tauri/`: the desktop app (a Tauri 2 window).
- `unity/Orlablocks/`: the Unity side of the export (C#, copied into a Unity project). `scripts/compile-unity.sh` compiles it against an installed Unity's own DLLs, without starting Unity.
- `plans/`: design docs, one per phase, kept as the project's development record. `GLOSSARY.md`: the terms used.

### Build the desktop app

Needs Rust (`rustup`) as well as Node.

```sh
npm run build        # dist/: the editor, the server bundle and the Control Panel
npm run package      # appbuilds/macos/: Orlablocks.app and the .dmg (bundles dist/ and this machine's Node)
```

On Windows x64, run `npm ci` first, then build the installer before the portable executable. Both builds use the same target executable path.

```sh
npm run tauri -- build --bundles nsis -- --locked
npm run tauri -- build --no-bundle --features portable -- --locked
```

The installer is in `src-tauri/target/release/bundle/nsis/`. The second build produces `src-tauri/target/release/orlablocks.exe`. The upstream [release workflow](.github/workflows/release.yml) also describes a Universal Mac build.

## License

OrlaBlocks is free software under the [GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0-only). Copyright © 2026 Orlando Almario.

- **Use it for anything**, including designing levels for commercial games. What you make with it (your projects, scenes and exports) is yours and isn't covered by the license.
- **If you distribute a modified OrlaBlocks, or run one as a service others use**, you must publish your changes under the AGPL too.
- **A commercial license** is available for anyone who wants to build on it without those terms (for example, in a closed product): write to yo@orla.games.

Contributions are welcome. By opening a pull request you agree that your contribution may be distributed under the AGPL and under OrlaBlocks' commercial licenses.
