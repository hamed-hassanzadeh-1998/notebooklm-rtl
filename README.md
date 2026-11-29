# NotebookLM RTL

A Firefox extension that applies a right-to-left (RTL) layout to [NotebookLM](https://notebook.google.com) for Persian and Arabic users.

The extension runs only on `https://notebook.google.com/*`. Persian and Arabic-script characters use the locally installed **Sahel** font; other characters retain the page's original fonts. Existing font weights and bold styling are preserved.

## Features

- **Persian and Arabic text** — uses the locally installed Sahel font; other text keeps the page's default font
- **AI responses** — right-aligned
- **Your messages** — right-aligned
- **Notebook title & summary** — right-aligned
- **Suggestion chips** — right-aligned
- **All menus and panels** — right-aligned
- **Code blocks** — stay LTR (so code doesn't break)

## Font requirement

Install the **Sahel** font on your system and make sure its family name is `Sahel`. The extension references the local font; it does not bundle or install it. If Sahel is unavailable, the page's existing font is used.

## Installation

To load the extension temporarily in Firefox:

1. Clone this repository:
   ```bash
   git clone https://github.com/hamed-hassanzadeh-1998/notebooklm-rtl.git
   ```
2. Open `about:debugging` in Firefox.
3. Select **This Firefox** → **Load Temporary Add-on**.
4. Choose `manifest.json` from the cloned repository.
5. Open [NotebookLM](https://notebook.google.com).

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension metadata and the site-specific content-script match |
| `rtl.css` | RTL layout and local Sahel font-face definition |
| `inject-rtl.js` | Applies the Persian font while preserving each element's original fallback font |

## Known Limitations

- Some sandboxed or cross-origin embedded content may not allow the extension's styles to be applied.

## Changelog

### Unreleased
- Restrict the extension to `https://notebook.google.com/*`.
- Use the local Sahel font for Persian and Arabic-script characters while preserving the original font for other characters.

### v2.0
- Full page RTL (previously only AI responses were RTL)
- Simplified CSS from 20+ selectors to a single `body` rule

### v1.0
- Initial release
- RTL for AI responses only
- Persian font styling
- Code blocks stay LTR

## Contributing

Found a bug or have an idea? [Open an issue](https://github.com/hamed-hassanzadeh-1998/notebooklm-rtl/issues).

## License

[MIT](LICENSE)
