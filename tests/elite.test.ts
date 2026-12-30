import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  findHighestVersionBindsFile,
  parseBindsXml,
  parseStartPresetContent
} from "../src/elite/bindings.js";
import { EliteStateStore } from "../src/elite/eliteData.js";
import { MoreStatusFlags, StatusFlags, StatusGuiFocus } from "../src/elite/statusFlags.js";
import {
  normalizeEliteKeyName,
  resolveBindingToScanCodes,
  resolveDirectInputScanCode
} from "../src/native/directInputCodes.js";
import { renderCounterButtonImage, renderPowerButtonImage } from "../src/native/imageRenderer.js";

describe("Bindings parser", () => {
  it("parses StartPreset.4.start with Windows CRLF endings cleanly", () => {
    const raw = "Custom\r\nCustom\r\nCustom\r\nCustom\r\n";
    expect(parseStartPresetContent(raw)).toEqual(["Custom", "Custom", "Custom", "Custom"]);
  });

  it("selects the highest versioned .binds file dynamically", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ed-binds-"));
    try {
      fs.writeFileSync(path.join(tmpDir, "Custom.binds"), "");
      fs.writeFileSync(path.join(tmpDir, "Custom.3.0.binds"), "");
      fs.writeFileSync(path.join(tmpDir, "Custom.4.1.binds"), "");
      fs.writeFileSync(path.join(tmpDir, "Custom.4.2.binds"), "");
      fs.writeFileSync(path.join(tmpDir, "Custom.4.3.binds"), "");

      const chosen = findHighestVersionBindsFile(tmpDir, "Custom");
      expect(chosen).toBe(path.join(tmpDir, "Custom.4.3.binds"));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("parses Elite .binds XML with primary, secondary, modifiers, and layout", () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Root PresetName="Custom" MajorVersion="4" MinorVersion="2">
  <KeyboardLayout>de-DE</KeyboardLayout>
  <LandingGearToggle>
    <Primary Device="Joystick" Key="Joy_4" />
    <Secondary Device="Keyboard" Key="Key_L">
      <Modifier Device="Keyboard" Key="Key_LeftControl" />
    </Secondary>
  </LandingGearToggle>
</Root>`;

    const parsed = parseBindsXml(xml);
    expect(parsed.keyboardLayout).toBe("de-DE");
    const gear = parsed.actions.get("LandingGearToggle");
    expect(gear?.secondary?.device).toBe("Keyboard");
    expect(gear?.secondary?.key).toBe("Key_L");
    expect(gear?.secondary?.modifiers).toEqual([{ device: "Keyboard", key: "Key_LeftControl" }]);
  });
});

describe("DirectInput scancode mapping", () => {
  it("normalizes Elite key names and maps modifiers", () => {
    expect(normalizeEliteKeyName("Key_LeftShift")).toBe("DIKLSHIFT");
    expect(normalizeEliteKeyName("Key_Numpad_Subtract")).toBe("DIKNUMPADMINUS");
    expect(resolveDirectInputScanCode("Key_L", "en-US")).toBe(0x26);
  });

  it("remaps de-DE Z/Y and umlauts to US hardware scancodes", () => {
    expect(resolveDirectInputScanCode("Key_Z", "de-DE")).toBe(0x15); // DIKY
    expect(resolveDirectInputScanCode("Key_Y", "de-DE")).toBe(0x2c); // DIKZ
  });

  it("resolves binding slot with modifiers", () => {
    const combo = resolveBindingToScanCodes(
      {
        secondary: {
          device: "Keyboard",
          key: "Key_L",
          modifiers: [{ device: "Keyboard", key: "Key_LeftControl" }]
        }
      },
      "en-US"
    );
    expect(combo).toEqual({ modifiers: [0x1d], key: 0x26 });
  });
});

describe("EliteStateStore", () => {
  it("decodes Status.json flags, Flags2, pips, and GUI focus", () => {
    const store = new EliteStateStore();
    store.handleStatusJson({
      Flags: StatusFlags.ShieldsUp | StatusFlags.LandingGearDown | StatusFlags.Supercruise,
      Flags2: MoreStatusFlags.OnFoot | MoreStatusFlags.SupercruiseOvercharge | MoreStatusFlags.SupercruiseAssist,
      Pips: [6, 4, 2],
      FireGroup: 2,
      GuiFocus: StatusGuiFocus.FSSMode
    });

    expect(store.status.shieldsUp).toBe(true);
    expect(store.status.landingGearDown).toBe(true);
    expect(store.status.supercruise).toBe(true);
    expect(store.status.onFoot).toBe(true);
    expect(store.status.supercruiseOvercharge).toBe(true);
    expect(store.status.supercruiseAssist).toBe(true);
    expect(store.status.pips).toEqual([6, 4, 2]);
    expect(store.status.firegroup).toBe(2);
    expect(store.status.guiFocus).toBe(StatusGuiFocus.FSSMode);
    expect(store.isFsdDisabled()).toBe(true);
  });

  it("tracks cargo limpets and journal route events", () => {
    const store = new EliteStateStore();
    store.handleCargoJson({
      Vessel: "Ship",
      Inventory: [
        { Name: "drones", Count: 12 },
        { Name: "gold", Count: 4 }
      ]
    });
    expect(store.limpetCount).toBe(12);

    store.handleJournalEvent({
      event: "FSDTarget",
      Name: "Sol",
      RemainingJumpsInRoute: 5,
      StarClass: "G"
    });
    expect(store.fsdTargetName).toBe("Sol");
    expect(store.remainingJumpsInRoute).toBe(5);

    store.handleJournalEvent({ event: "NavRouteClear" });
    expect(store.remainingJumpsInRoute).toBe(0);
  });
});

describe("SVG Image Renderer", () => {
  it("overlays power pips and jump counters as SVG data URIs", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ed-img-"));
    try {
      const pngPath = path.join(tmpDir, "test.png");
      // Minimal 1x1 transparent PNG
      fs.writeFileSync(
        pngPath,
        Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
          "base64"
        )
      );

      const powerUri = renderPowerButtonImage(pngPath, {
        pips: 5,
        pipColor: "#ffffff",
        halfPipColor: "#909090",
        noPipColor: "#303030"
      });
      expect(powerUri).toMatch(/^data:image\/svg\+xml;base64,/);

      const counterUri = renderCounterButtonImage(pngPath, 7, "#ff8800");
      expect(counterUri).toMatch(/^data:image\/svg\+xml;base64,/);
      const decoded = Buffer.from(counterUri!.split(",")[1], "base64").toString("utf8");
      expect(decoded).toContain(">7<");

      // #ff00ff hides overlay and returns raw PNG
      const hiddenUri = renderCounterButtonImage(pngPath, 7, "#ff00ff");
      expect(hiddenUri).toMatch(/^data:image\/png;base64,/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
