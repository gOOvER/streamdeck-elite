<div align="center">

<img src=".github/assets/social-banner.png" width="100%" alt="streamdeck-elite banner" />

# streamdeck-elite

**Native Elgato Stream Deck plugin for Elite Dangerous — powered by the official Node.js / TypeScript Stream Deck SDK (`@elgato/streamdeck` v2) and Windows DirectInput hardware scancodes.**

[![CI](https://github.com/gOOvER/streamdeck-elite/actions/workflows/ci.yml/badge.svg)](https://github.com/gOOvER/streamdeck-elite/actions/workflows/ci.yml)
[![GitHub Release](https://img.shields.io/github/v/release/gOOvER/streamdeck-elite?include_prereleases)](https://github.com/gOOvER/streamdeck-elite/releases)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Stream Deck](https://img.shields.io/badge/Stream%20Deck-7.1%2B-0078ff)](https://docs.elgato.com/streamdeck/sdk/introduction/getting-started/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Support](https://img.shields.io/badge/Support-Donate-ff69b4?logo=ko-fi&logoColor=white)](https://donate.goover.dev)

</div>

---

## Overview

`streamdeck-elite` connects directly to **Elite Dangerous** (`Status.json`, `Cargo.json`, `NavRoute.json`, Player Journals, and `.binds` XML presets) to provide live visual feedback on your Elgato Stream Deck and send native DirectInput keyboard scancodes to the game.

If you press a key on your keyboard or HOTAS, the Stream Deck buttons update automatically to reflect the live in-game state.

> **Standalone Fork:** I maintain this repository as an independent, modernized fork of [`mhwlng/streamdeck-elite`](https://github.com/mhwlng/streamdeck-elite), migrated from legacy `.NET Framework 4.8` to the official Elgato **Node.js / TypeScript Stream Deck SDK** (`@elgato/streamdeck` v2).

---

## Requirements

- **OS:** Windows 10 / 11 (x64)
- **Elgato Stream Deck Software:** `7.1` or higher (includes Node.js 24 runtime)
- **Elite Dangerous:** Live / Odyssey / Horizons (Standalone, Steam, or Epic Games)
- **Key Bindings:** Each function you want to trigger must have a **keyboard binding** configured in Elite Dangerous (the plugin reads your bindings automatically and reloads them live when changed).

---

## Supported Actions (12)

### 1. Toggle Button (19 live-synced toggles)
Shows live ON/OFF state from `Status.json` and supports an optional `.wav` click sound:
- Analysis Mode, Cargo Scoop, Flight Assist, Galaxy Map, Hardpoints, Landing Gear, Lights, Night Vision, Silent Running
- SRV Drive Assist, SRV Handbrake, SRV Turret
- Supercruise, **Supercruise Overcharge (SCO)** (`UseBoostJuice`), System Map
- Comms Panel, Nav Panel, Role Panel, Systems Panel

> For Odyssey On-Foot mode, Galaxy Map, System Map, Lights, and Night Vision automatically use the corresponding on-foot bindings.

### 2. Power Distributor Button (`SYS`, `ENG`, `WEP`, `RST`)
- Displays live vector-rendered pip bars (full, half, and empty pips) on top of your custom button images.
- **Long press (> 500 ms)** sets the selected distributor channel to 4 pips.
- `SYS` supports a separate **Alarm** image when under attack and below 4 pips.
- Setting any pip color to `#ff00ff` hides that pip layer. Animated `.gif` images are displayed unmodified without overlays.

### 3. Alarm Button (4 alerts)
- **Highest Threat** (alarm when under attack)
- **Deploy Chaff** (alarm when under attack)
- **Deploy Heatsink** (alarm when overheating)
- **Deploy Shield Cell Bank** (alarm when shields are down)

### 4. Hyperspace / FSD Button (3 modes)
- **Toggle FSD** (`HyperSuperCombination`), **Supercruise**, **Hyperspace Jump**
- 3 states: **Engaged**, **Enabled**, **Disabled** (automatically disabled when Docked, Landed, Landing Gear Down, Cargo Scoop Deployed, Hardpoints Deployed, Mass Locked, FSD Cooldown, In SRV, or On Foot).
- Overlays **Remaining Jumps in Route** (hidden if text color is `#ff00ff` or when using an animated `.gif`).

### 5. Route Button
- Shows **Enabled** when `Remaining Jumps in Route > 0` and **Disabled** when `0`, with live jump count overlay.
- Executes `TargetNextRouteSystem` on press.

### 6. FSS Button
- 3 states: **Engaged** (in FSS mode), **Enabled** (in Supercruise), **Disabled** (not in Supercruise).
- Automatically switches to Analysis Mode when entering FSS, with an optional checkbox to keep Analysis Mode when exiting FSS.

### 7. Limpet Controller Button
- Displays the live **limpet count** from `Cargo.json` and switches to the configured Fire Group (`A`–`H`) before firing Primary or Secondary fire.

### 8. Firegroup Button
- 3 states (**On**, **Off**, **Disabled**) for direct Fire Group `A`–`H` selection.

### 9. Static Button (Multi-Action compatible)
- Sends a single non-repeating DirectInput keypress using the game's configured keyboard binding (Combat, Fighter, Misc, Navigation, Ship, SRV, Hyperspace, On Foot, Scanners, state-aware Toggles, and Fire Groups).

### 10. Repeating Static Button
- Holds the key down while pressed and releases it when released (e.g., Field Neutraliser, Galaxy Map translation, Sensor Range, FSS Honk/Zoom, On-Foot Access Panel).

### 11. Dial Button (Stream Deck+)
- Supports **Dial CW**, **Dial CCW** (hold-on-rotate with automatic debounced release), **Dial Press**, **Touch Press**, and **Touch Long Press**.

### 12. FireGroup Dial (Stream Deck+)
- Cycles Fire Groups with the dial, displays `FG : A`–`H` on the touch strip, and supports Dial Press / Touch Press / Touch Long Press actions.

---

## Key Bindings Discovery & Troubleshooting

The plugin automatically reads `StartPreset.4.start` (or `StartPreset.start`) from:
```text
%LocalAppData%\Frontier Developments\Elite Dangerous\Options\Bindings\
```

It dynamically selects the **highest versioned `.binds` file** (e.g. `Custom.4.2.binds`, `Custom.4.1.binds`, `Custom.4.0.binds`, `Custom.3.0.binds`, `.binds`, and future versions automatically) and falls back to **Steam** (`libraryfolders.vdf`) and **Epic Games** (`Manifests/*.item`) default `ControlSchemes` directories.

- **Clear an image or sound path:** Click the label in front of the file picker in the Property Inspector.
- **Example button icons:** Included in [`assets/example-icons/`](assets/example-icons/). Keep your custom icons in a separate folder outside the plugin directory so updates never overwrite them.
- **Bindings not triggering?**
  1. Ensure the action has a **Keyboard** binding in Elite Dangerous (joystick/mouse-only bindings cannot be simulated).
  2. Save your bindings as a **Custom** preset in Elite Dangerous so `StartPreset.4.start` points to your `.binds` file.
  3. Check the plugin log inside `%AppData%\Elgato\StreamDeck\Plugins\com.goover.elite.sdPlugin\logs\`.

---

## Automatic Profile Switching

You can configure `Profiles` in `com.goover.elite.sdPlugin/manifest.json` to switch Stream Deck profiles automatically based on live in-game states (e.g., `Hardpoints`, `InSRV`, `OnFoot`, `Supercruise`, `SupercruiseOvercharge`, `SupercruiseAssist`, `FSSMode`, `GalaxyMap`, `Main`, and `Inv*` negations). The plugin only switches profiles while `EliteDangerous64.exe` is running.

---

## Development & Building from Source

```bash
# Install dependencies (Node.js 24+)
npm install

# Run TypeScript typecheck & unit tests
npm run typecheck
npm test

# Build com.goover.elite.sdPlugin/bin/plugin.js
npm run build

# Package a .streamDeckPlugin installer via Elgato CLI
npm run pack
```

To test locally in Elgato Stream Deck, link or copy `com.goover.elite.sdPlugin` into `%AppData%\Elgato\StreamDeck\Plugins\com.goover.elite.sdPlugin` (or run `npx @elgato/cli link com.goover.elite.sdPlugin`) and restart Stream Deck.

---

## Changelog & Contributors

- See [`CHANGELOG.md`](CHANGELOG.md) for the full release history.
- See [`CONTRIBUTORS.md`](CONTRIBUTORS.md) for maintainer and contributor credits.

---

## Credits & Acknowledgments

This plugin builds upon and is made possible by the following projects, authors, and resources:

- **[mhwlng/streamdeck-elite](https://github.com/mhwlng/streamdeck-elite)** — Original C# plugin author (`v1.0`–`v2.7.4`), action design, and international keyboard-layout scancode tables.
- **[Elgato Stream Deck SDK (`@elgato/streamdeck`)](https://docs.elgato.com/streamdeck/sdk/introduction/getting-started/)** — Official Node.js / TypeScript plugin SDK.
- **[Koffi](https://koffi.dev/)** — Fast native C FFI library used for Windows `SendInput` DirectInput scancodes, `PlaySoundW` audio, and `SHGetKnownFolderPath`.
- **[fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser)** — Safe, zero-dependency XML parser for Elite Dangerous `.binds` files.
- **[BarRaider/streamdeck-tools](https://github.com/BarRaider/streamdeck-tools)** — Stream Deck tooling and Property Inspector styling heritage from the original C# plugin.
- **[MagicMau/EliteJournalReader](https://github.com/MagicMau/EliteJournalReader)** — Elite Dangerous Journal & `Status.json` schema reference from the original C# plugin.
- **[ishaaniMittal/inputsimulator](https://github.com/ishaaniMittal/inputsimulator)** — DirectInput scancode reference from the original C# plugin.
- **[Nerd or Die — Stream Deck Key Icons](https://nerdordie.com/product/stream-deck-key-icons/)** — Example icon inspiration.
- **[Freesound.org](https://freesound.org/)** — Included `.wav` button click sound effects by `brnck`, `kickhat`, `NenadSimic`, `juanfg`, and `florian_reinke` (see [`com.goover.elite.sdPlugin/sounds/readme.txt`](com.goover.elite.sdPlugin/sounds/readme.txt)).

---

## License

Licensed under the [MIT License](LICENSE).
