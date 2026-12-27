<div align="center">

# Goodstuff-OS

**A complete desktop operating system that runs inside a single HTML file.**

No build step. No dependencies to install. No framework. Open it in a browser and you have a window manager, a virtual filesystem, nine native apps — and everything persists between sessions.

[![Version](https://img.shields.io/badge/version-v2.6-10B981?style=flat-square&labelColor=141414)](#overview)
[![Runtime](https://img.shields.io/badge/runtime-any%20modern%20browser-10B981?style=flat-square&labelColor=141414)](#quick-start)
[![Footprint](https://img.shields.io/badge/footprint-single%20file%20%C2%B7%20106%20KB-10B981?style=flat-square&labelColor=141414)](#architecture)
[![Dependencies](https://img.shields.io/badge/deps-zero%20build%20step-10B981?style=flat-square&labelColor=141414)](#quick-start)
[![License](https://img.shields.io/badge/license-%C2%A9%20Goodstuff%20Designs-262626?style=flat-square&labelColor=141414)](#license--credits)

[Overview](#overview) · [Architecture](#architecture) · [Quick Start](#quick-start) · [Usage](#usage) · [Configuration](#configuration) · [License & Credits](#license--credits)

</div>

<!-- Add screenshot: docs/preview.png — desktop boot state with terminal open -->

---

## Overview

Browser-based "OS" demos usually stop at a draggable window and a fake desktop icon. Goodstuff-OS is the rest of the machine: a real window manager with snapping, tiling and three workspaces; a persistent virtual filesystem that survives refresh; a functional terminal with twenty built-in commands; and nine interlinked apps — including a browser that renders both live websites and the OS's own virtual files, and a local-first AI chat that can actually operate the system.

Everything ships in one self-contained file with a flat, terminal-inspired dark interface. It is aimed at anyone who wants a reference implementation of OS concepts — window management, filesystems, process-like app state — in pure vanilla JavaScript, or simply a striking personal desktop that runs from a file.

| Capability | What It Does | Key Tech / Module |
| --- | --- | --- |
| Window Manager | Drag, 8-direction resize, edge snap, tile-all, 3 workspaces, z-order focus | `WM` |
| Virtual Filesystem | Persistent tree with folders, trash, seed content; read/write from every app | `VFS` + `State` |
| Terminal | 20 commands incl. `tree`, `neofetch`, `theme`, `wallpaper`, `open <app>`, `matrix` | `Apps.terminal` |
| Files + Editor | Browsable folders, context menus, rename/delete-to-trash, editor with `Ctrl+S` | `Files`, `Editor` |
| Browser | Real iframe navigation, bookmarks, local-file URLs, `vfs:` scheme, Wikipedia search fallback | `Apps.browser` |
| AI Chat | Offline rule-based assistant that opens apps, reads the VFS, runs safe math | `Apps.chat` |
| System Monitor | Live simulated CPU/RAM metrics with sparkline canvases | `SysMon` |
| Tasks | Kanban board with drag-and-drop, persisted per column | `Apps.tasks` |
| Config | Accent color, wallpaper pattern, audio toggle — applied globally, persisted | `Config` + `setSetting` |
| Command Palette | `Ctrl+K` fuzzy launcher over apps and actions | `Palette` |
| Persistence | VFS, tasks, settings and chat history in `localStorage` under fixed keys | `State.load/save` |

## Architecture

```mermaid
flowchart TD
    U[User input<br>keyboard · mouse] --> BOOT[Boot sequence<br>log lines → skip on click]
    BOOT --> INIT[init<br>wires topbar · dock · palette · ctx menus]
    INIT --> WM[Window Manager<br>drag · resize · snap · tile · workspaces]
    WM --> APPS[App mounts<br>terminal · files · editor · sysmon · tasks<br>config · calc · chat · browser]
    APPS --> VFS[VFS<br>/home/guest/*]
    VFS --> STATE[State.serialize]
    STATE --> LS[(localStorage<br>aetheros_v26 · goodstuff_chat)]
    STATE --> SETT[Settings<br>accent · wallpaper · audio]
    SETT --> DESK[Desktop layer<br>pattern + logo · matrix rain]
    APPS --> BR[Iframe sandbox<br>web · local files · vfs: docs]

    classDef box fill:#141414,stroke:#10B981,color:#E5E5E5
    classDef hot fill:#141414,stroke:#F59E0B,color:#E5E5E5
    classDef store fill:#141414,stroke:#262626,color:#E5E5E5
    class U,BOOT,INIT,WM,APPS,DESK,BR box
    class SETT,VFS hot
    class LS,STATE store
```

The whole runtime lives in six `<script>` blocks inside one document, executed in dependency order: utilities and state first, then the window manager, then chrome (topbar, dock, context menus, palette), then the app registry and native apps, and finally the boot/init sequence.

**Project structure**

```text
.
├── aether-os.html      # the entire OS — markup, CSS, and all six script blocks
└── browser/            # companion site rendered by the OS Browser app
    ├── index.html
    ├── app.js
    └── styles.css
```

## Quick Start

**Prerequisites:** any current desktop browser (Edge, Chrome, Firefox, Safari). Nothing else — no Node, no package manager, no build.

```shell
# 1. Open it
#    Double-click aether-os.html — file:// works out of the box.

# 2. Or serve it (optional, identical behavior)
python -m http.server 8000
#    → http://localhost:8000/aether-os.html
```

The first load runs a short boot sequence (click anywhere to skip), then opens the Terminal automatically. Press `Ctrl+K` for the command palette.

> The only external request is Google Fonts (Inter, JetBrains Mono). Offline, the OS falls back to system monospace and keeps working.

## Usage

**Keyboard reference** — all bindings verified in source:

| Keys | Action |
| --- | --- |
| `Ctrl+K` | Command palette (apps + actions) |
| `Alt+T` | Tile all open windows |
| `Alt+W` | Close focused window |
| `Alt+1` / `Alt+2` / `Alt+3` | Switch workspace |
| `Ctrl+L` | Clear terminal scrollback |
| `Ctrl+S` | Save file in Editor |
| `Esc` | Dismiss context menu / palette |
| Double-click desktop | Context actions (New File, Open Terminal, Tile, Wallpaper, Settings, About) |

<details>
<summary><strong>Terminal command reference</strong></summary>

| Command | Description |
| --- | --- |
| `help` | Command list |
| `ls` / `cd` / `pwd` | Navigate the virtual filesystem |
| `cat <file>` | Print a file |
| `mkdir <dir>` / `touch <file>` / `rm <path>` | Create and remove |
| `tree` | Render the VFS as a tree |
| `open <app>` | Launch an app by id (`files`, `browser`, `chat`, …) |
| `theme` / `wallpaper` | Cycle accent color / wallpaper pattern |
| `df` | VFS usage summary |
| `history` | Command history |
| `date` / `whoami` / `uname` / `neofetch` | Session info |
| `clear` (`Ctrl+L`) | Clear scrollback |
| `matrix` | Digital rain easter egg |

</details>

**The Browser app** starts on the companion site in `browser/` and handles three kinds of destinations:

- **Web URLs** — typed directly or via the bookmarks bar, with Wikipedia search fallback
- **Local files** — relative paths like `browser/index.html` resolve against the OS file's own location
- **`vfs:` documents** — virtual files render in-frame; `vfs:/home/guest/Documents/homepage.html` is the seeded, Editor-editable start page

## Configuration

All configuration lives in the **Config** app (dock icon) and persists automatically.

| Setting | Values | Effect |
| --- | --- | --- |
| Accent color | Emerald, Coral, Amber, Sand | Tints focus rings, dock dots, UI highlights |
| Wallpaper | Grid, dots, mesh, solid | Desktop background pattern |
| Audio | On / Off | UI sound toggle |

**Storage keys** (do not change across updates — your data lives here):

| Key | Contents |
| --- | --- |
| `aetheros_v26` | Virtual filesystem, Kanban tasks, settings |
| `goodstuff_chat` | AI Chat conversation history |

<details>
<summary><strong>Resetting the machine</strong></summary>

The OS has no factory-reset command by design. To reset, clear the two `localStorage` keys above from DevTools → Application → Local Storage for the page's origin, then refresh — the VFS re-seeds on next load.

</details>

<details>
<summary><strong>Why some sites won't render in the Browser</strong></summary>

Sites that send `X-Frame-Options: DENY` or a restrictive `frame-ancestors` CSP (Google, GitHub, X, most banks) refuse to be embedded in *any* iframe — this is server-side policy, not a bug in the OS. The Browser's ↗ button opens the address in a real tab instead.

</details>

## Roadmap

- [x] Window manager: drag, resize, snap, tile, workspaces
- [x] Persistent VFS with trash + seed content
- [x] Terminal with 20 commands incl. theming and app launching
- [x] Command palette (`Ctrl+K`)
- [x] Browser with local-file and `vfs:` rendering
- [x] Offline AI Chat that operates OS state
- [ ] Multiple desktops-per-workspace wallpapers
- [ ] Terminal pipes and redirection
- [ ] Import/export VFS as a downloadable archive

## Contributing

This project is maintained by Goodstuff Designs. If you'd like to propose a change: fork, create a feature branch, and open a pull request describing the behavior change against the relevant script block (see Architecture). Keep the single-file constraint and the flat, no-purple/no-blue palette intact.

## License & Credits

Copyright © **[Goodstuff Designs](https://goodstuffdesigns.co.za)** — All rights reserved.

Built and maintained by **Goodstuff Designs**, an IT, web design and hosting studio in Heidelberg, South Africa, working with clients worldwide — managed IT, networks, cybersecurity, websites and hosting, AI automation and digital marketing from one team.

- Website: <https://goodstuffdesigns.co.za>
- Open-source work: the [Project Vault](https://code-namecode.github.io/Project-Vault/) archive and **Goodstuff-Studio**, the desktop AI workspace for Windows

The OS branding — hostname `goodstuff`, user `guest@goodstuff`, `gs-comp` network — reflects that origin. Goodstuff-OS sits alongside the studio's commercial products as its open, browser-native sibling.
