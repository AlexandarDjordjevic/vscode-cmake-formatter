
# CMake Formatter

A VS Code/Cursor extension that formats CMake files using [gersemi](https://github.com/BlankSpruce/gersemi).

## Requirements

- [gersemi](https://github.com/BlankSpruce/gersemi) must be installed:

```bash
pip install gersemi
```

## Features

- Format CMake files (`CMakeLists.txt` and `*.cmake`)
- Format on save support (enable `editor.formatOnSave` in VS Code settings)
- Configurable line width and gersemi path

## Extension Settings

| Setting | Description | Default |
|---------|-------------|---------|
| `cmakeFormatter.gersemiPath` | Path to the gersemi executable | `gersemi` |
| `cmakeFormatter.lineWidth` | Maximum line width for formatting | `80` |

## Usage

1. Open a CMake file (`CMakeLists.txt` or `*.cmake`)
2. Use `Format Document` command (`Shift+Alt+F` on Windows/Linux, `Shift+Option+F` on macOS)
3. Or enable format on save in your settings:

```json
{
  "editor.formatOnSave": true
}
```

## Development

```bash
# Install dependencies
npm install

# Compile
npm run compile

# Watch for changes
npm run watch

# Package extension
npm run package
```
