# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.0.0] - 2026-12-30

### Added
- Complete migration to the official Elgato **Node.js / TypeScript Stream Deck SDK (`@elgato/streamdeck` v2, Node.js 24+, Stream Deck 7.1+)**.
- Native Windows DirectInput hardware scancode simulation (`user32.dll` `SendInput` with `KEYEVENTF_SCANCODE` & `KEYEVENTF_EXTENDEDKEY`), native WAV playback (`winmm.dll` `PlaySoundW`), and Known Folder lookup (`shell32.dll` `SHGetKnownFolderPath` with proper `CoTaskMemFree`) via `koffi` FFI.
- Dynamic versioned `.binds` discovery across LocalAppData, Steam libraries, and Epic Games manifests (automatically picks the highest `*.X.Y.binds` version including `.4.2.binds` and future versions).
- Elite Dangerous Update 18+ `Flags2` telemetry support for **Supercruise Overcharge (SCO)** (Bit 20) and **Supercruise Assist** (Bit 21), including a live SCO Toggle action and auto-profile-switching rules.
- HiDPI `@2x` variants for `Default@2x.png` and `pluginDialIcon@2x.png`.
- Vector SVG overlay rendering for Power Distributor Pips, Remaining Jumps, and Limpet counters (preserving animated GIFs and `#ff00ff` hide color).
- Unit test suite (`vitest`) covering `.binds` XML parsing, CRLF `StartPreset` handling, keyboard-layout scancode remapping, `Status.json`/Journal state decoding, and SVG overlay rendering.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`), `CONTRIBUTORS.md`, `.github/FUNDING.yml`, and local visual assets (`.github/assets/`).

### Changed
- Standalone fork identity (`com.goover.elite` / `com.goover.elite.sdPlugin`) while retaining full feature parity across all 12 actions (Toggle, Alarm, Power, Hyperspace, Route, FSS, Limpet, Firegroup, Static, Repeating Static, Dial, FireGroup Dial).
- Event-driven `EliteStateStore` with dirty-checked image updates and cached `EliteDangerous64.exe` detection (eliminating per-button 1-second GDI+ re-renders and per-button process enumeration).
- Replaced the 3,889-line static key switch table with a concise, data-driven action dispatcher (`src/elite/eliteKeys.ts`).
- Rebuilt all 12 Property Inspectors in clean vanilla HTML/JS with shared option definitions (`pi-common.js` & `pi-options.js`).
- Updated `README.md` with accurate action counts, updated bindings/Epic documentation, safe troubleshooting guidance, and complete third-party tool & sound attributions.

### Fixed
- Fixed startup crash when `StartPreset.4.start` or `StartPreset.start` is missing or uses Windows CRLF (`\r\n`) line endings.
- Fixed `UnderAttack` timeout calculation (now uses full elapsed milliseconds instead of modulo-60 seconds).
- Eliminated all GDI+ Font/Brush/Bitmap handle leaks, `SHGetKnownFolderPath` native memory leak, and `Process` handle leaks from the legacy .NET implementation.
- Fixed `document.getElementById('#sdpi-dynamic-styles')` bug in the Property Inspector.

### Security
- Removed legacy `jquery-3.3.1.min.js` (resolving CVE-2019-11358, CVE-2020-11022, and CVE-2020-11023).
- Enabled safe XML parsing (`processEntities: false`) via `fast-xml-parser` for `.binds` files.
- Removed unused `ini-parser` dependency and removed the unsafe "run StreamDeck.exe as administrator" recommendation.
