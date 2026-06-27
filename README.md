# PatternPolice — Dark Pattern Detector

A Chrome Extension that scans web pages for manipulative UI patterns (dark patterns) and highlights them with warnings.

## Features

- **Real-time scanning** — Detects dark patterns as pages load
- **Visual highlights** — Suspicious elements get colored overlays
- **Pattern categories** — Urgency, scarcity, guilt-tripping, hidden costs, forced actions
- **Manipulation score** — Overall page trustworthiness rating
- **Popup dashboard** — Summary of detected patterns per page
- **100% local** — No data sent anywhere, all analysis runs in-browser

## Detected Patterns

- 🔴 **Urgency** — "Only 2 left!", countdown timers, limited-time pressure
- 🟡 **Scarcity** — Fake stock counts, "X people viewing this"
- 🟠 **Guilt-tripping** — "No thanks, I don't want to save money"
- 🔵 **Hidden costs** — Fees revealed late in checkout
- ⚫ **Forced actions** — Pre-checked boxes, confusing opt-out language

## Installation

1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select the `extension/` folder

## Privacy

- ❌ No data sent to any server
- ❌ No tracking or analytics
- ✅ All pattern detection runs locally via regex/heuristic matching
- ✅ Page content never leaves your device

## Permissions

| Permission | Why |
|---|---|
| `activeTab` | Read page content to scan for dark patterns |
| `storage` | Save user preferences and scan history |
| `<all_urls>` (host) | Content script needs to run on shopping/subscription sites |

## License

MIT
