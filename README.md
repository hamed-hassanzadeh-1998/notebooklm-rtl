# NotebookLM RTL

A Firefox extension that gives Persian and Arabic text localized right-to-left (RTL) direction and Vazirmatn typography without reversing NotebookLM's interface.

## What it changes

- Detects Arabic-script text in text blocks and inline text, including content added or streamed after page load.
- Sets `dir="auto"` only on detected text regions. English-only content is left untouched; mixed-script text uses the browser's bidirectional text algorithm.
- Keeps the Resources, Chat, and Studio columns and their controls in the site's original layout. It does not set direction on `html`, `body`, or shared layout containers.
- Uses the Vazirmatn variable font for Arabic-script glyphs once its file is supplied in `fonts/`, retaining each localized region's original font as its Latin fallback. Tahoma is the Arabic-script fallback when the bundled font is unavailable and Tahoma exists on the system.
- Does not transform buttons, form controls, navigation/toolbars, code, math, SVG/icons, or code editors.

## Supported sites and permissions

The extension content script is limited to these HTTPS origins:

- `notebook.google.com` (current NotebookLM site)
- `notebooklm.google.com` (compatibility)
- `*.scf.usercontent.goog` (reported NotebookLM interactive-content frames; see this [integration report](https://dev.to/shaojie/how-i-pulled-data-out-of-a-cross-origin-iframe-i-couldnt-touch-3ccm))

The manifest grants host access only to these origins so the content script can inspect text and apply local styles in each matched frame. The Vazirmatn font file is listed as a web-accessible resource only for the same origins, as required for a page stylesheet to load an extension-bundled font. The extension does not send page content anywhere and does not request access to unrelated sites.

NotebookLM's use of the interactive-frame host may change. Other frame origins, closed shadow roots, and content blocked by the browser or page sandbox cannot be styled.

## Vazirmatn font setup

The extension expects one official variable WOFF2 file at this exact path:

| Filename | Supported weight | Destination | Required |
|---|---|---|---|
| `Vazirmatn[wght].woff2` | 100–900 (variable) | `<extension folder>/fonts/` | Yes |

Download the latest Vazirmatn release from the [official GitHub releases](https://github.com/rastikerdar/vazirmatn/releases/latest), or obtain the [official variable WOFF2 file](https://raw.githubusercontent.com/rastikerdar/vazirmatn/master/fonts/webfonts/Vazirmatn%5Bwght%5D.woff2) from the [source repository](https://github.com/rastikerdar/vazirmatn). From the package/repository, copy `fonts/webfonts/Vazirmatn[wght].woff2` into this project's `fonts/` directory, keeping the filename exactly as shown. Do not rename the file. The source project licenses Vazirmatn under the SIL Open Font License; if you redistribute the font with the extension, include the upstream `OFL.txt` license alongside it.

The single variable font face declares the full 100–900 range, allowing the browser to select all nine weights (100, 200, 300, 400, 500, 600, 700, 800, and 900) without mapping separate static files to incorrect weights. The CSS limits that face to Arabic-script Unicode ranges, so Latin characters continue to use the page's original font. If the WOFF2 file cannot be loaded, the CSS tries local Tahoma for Arabic-script glyphs, then the region's original font stack.

The font binary is intentionally not included in this repository. Until you copy it into `fonts/`, the Vazirmatn face cannot load; the configured fallbacks remain in place.

## Install temporarily in Firefox

1. Copy `Vazirmatn[wght].woff2` into the repository's `fonts/` directory.
2. Open `about:debugging` in Firefox.
3. Choose **This Firefox** → **Load Temporary Add-on**.
4. Select this repository's `manifest.json`.
5. Open NotebookLM on either supported NotebookLM domain.

## Implementation

| File | Purpose |
|---|---|
| `manifest.json` | Site/frame matches, minimum host permissions, and scoped font exposure |
| `rtl.css` | Single source of truth for font faces and localized-text styles |
| `inject-rtl.js` | Incrementally detects eligible Arabic-script text and applies `dir="auto"` |
| `fonts/` | Destination for the manually supplied Vazirmatn variable WOFF2 |

## Limitations

- Detection operates on the document DOM; shadow-root content and unapproved iframe origins are outside its scope.
- Interactive-frame host usage is based on third-party integration reports, not a live authenticated NotebookLM session. If Google changes the frame host, those frames will no longer match until the manifest is updated.
- The font must be copied into `fonts/` manually before Vazirmatn typography is available.

## Changelog

### Unreleased
- Replace page-wide RTL with per-region Arabic-script detection and automatic bidirectional text direction.
- Preserve the original three-column application layout and exclude interactive, navigation, code, math, and icon regions.
- Process added and streamed text incrementally rather than rescanning the entire document.
- Configure the official Vazirmatn variable WOFF2 for weights 100–900, Arabic-script-only font matching, Tahoma fallback, and scoped extension resource access.
- Match the current NotebookLM domain, compatibility domain, and reported interactive-content frame host with narrow host permissions.

### v2.0
- Full page RTL (previously only AI responses were RTL).
- Simplified RTL styling.

### v1.0
- Initial release with RTL styling for AI responses and LTR code blocks.

## Contributing

Found a bug or have an idea? [Open an issue](https://github.com/hamed-hassanzadeh-1998/notebooklm-rtl/issues).

## Font license

Vazirmatn is a separate font project licensed under the SIL Open Font License. See the upstream [`OFL.txt`](https://github.com/rastikerdar/vazirmatn/blob/master/OFL.txt); include it when redistributing the font with the extension.
