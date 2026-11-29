# NotebookLM RTL

A Firefox extension that makes [Google NotebookLM](https://notebook.google.com) fully **right-to-left (RTL)** for Persian and Arabic users.

## The Problem

Google NotebookLM displays all content left-to-right (LTR). This makes Persian and Arabic text hard to read — paragraphs feel reversed, line breaks look wrong, and the reading flow is unnatural.

## The Solution

This extension injects CSS into NotebookLM to make the entire page RTL:

- **Persian and Arabic text** — uses the locally installed Sahel font; other text keeps the page's default font
- **AI responses** — right-aligned with proper Persian fonts
- **Your messages** — right-aligned
- **Notebook title & summary** — right-aligned
- **Suggestion chips** — right-aligned
- **All menus and panels** — right-aligned
- **Code blocks** — stay LTR (so code doesn't break)

## Screenshots

| Before | After |
|--------|-------|
| Text is left-aligned and hard to read | Text is right-aligned with proper flow |

## Installation

### From Firefox Add-ons (Recommended)

1. Go to [NotebookLM RTL on Firefox Add-ons](#) *(link coming soon)*
2. Click **Add to Firefox**
3. Done! Open [NotebookLM](https://notebook.google.com) and enjoy RTL.

### Manual Installation (for developers)

1. Clone this repo:
   ```bash
   git clone https://github.com/hamed-hassanzadeh-1998/notebooklm-rtl.git
   ```
2. Open Firefox and go to `about:debugging`
3. Click **This Firefox** → **Load Temporary Add-on**
4. Select `manifest.json` from the cloned folder
5. Open [NotebookLM](https://notebook.google.com)

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension config (name, version, permissions, content scripts) |
| `rtl.css` | Main RTL styles injected into the page |
| `inject-rtl.js` | JS that injects RTL styles into iframes |

## Known Limitations

- **Quiz and Flashcard sections** are loaded inside sandboxed `blob:` iframes by Google. Due to browser security restrictions, no extension can modify their content.

## Changelog

### v2.0
- Full page RTL (previously only AI responses were RTL)
- Simplified CSS from 20+ selectors to a single `body` rule

### v1.0
- Initial release
- RTL for AI responses only
- Persian fonts (Tahoma, Vazirmatn)
- Code blocks stay LTR

## Contributing

Found a bug or have an idea? [Open an issue](https://github.com/hamed-hassanzadeh-1998/notebooklm-rtl/issues).

## License

[MIT](LICENSE)
