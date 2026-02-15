# Obsidian Justfile

An [Obsidian](https://obsidian.md) plugin that integrates the [`just`](https://github.com/casey/just) task runner, allowing you to discover and execute justfile recipes as Obsidian commands.

> [!WARNING]
> This plugin is in early beta. Expect breaking changes.

## Features

- Automatically scans justfiles and registers recipes as Obsidian commands
- Supports multiple justfile locations with configurable labels
- Presents a modal dialog for recipes that require parameters
- Cross-platform with sensible defaults for macOS, Linux, and Windows

## Requirements

- [Obsidian](https://obsidian.md) 1.11.0+ (desktop only)
- [`just`](https://github.com/casey/just) installed and accessible

## Installation

### BRAT (Beta)

Install via the [BRAT](https://github.com/TfTHacker/obsidian42-brat) plugin using this repository's URL.

### Manual

1. Download the latest release from the [releases page](https://github.com/davisriedel/obsidian-justfile/releases)
2. Extract `main.js`, `manifest.json`, and `styles.css` into `<vault>/.obsidian/plugins/obsidian-justfile/`
3. Enable the plugin in Obsidian settings

## Configuration

Go to **Settings → Justfile** to configure:

| Setting | Description |
| --- | --- |
| Just executable | Path to the `just` binary |
| Shell | Shell used to execute recipes |
| PATH | `PATH` environment variable passed to the shell |
| Justfile locations | List of justfiles to scan, each with a label and path |

Each justfile location has a **label** (used to prefix command names) and a **path** (absolute or relative to the vault root).

## Usage

After configuring at least one justfile location, recipes are registered as Obsidian commands named `Justfile <label>: <recipe>`. Open the command palette and search for your recipe to run it. Recipes with required parameters will prompt for input before executing.

> [!NOTE]
> Only public recipes with simple positional parameters are supported. Recipes with variadic or optional parameters are excluded.

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md) for setup instructions.

## License

[MIT](LICENSE) © Davis Riedel
