import fs from "node:fs";
import path from "node:path";
import streamDeck from "@elgato/streamdeck";
import { XMLParser } from "fast-xml-parser";

export enum BindingType {
  General = 0,
  Ship = 1,
  Srv = 2,
  OnFoot = 3
}

export interface KeyModifier {
  device: string;
  key: string;
}

export interface KeySlot {
  device: string;
  key: string;
  modifiers: KeyModifier[];
}

export interface StandardBindingInfo {
  primary?: KeySlot;
  secondary?: KeySlot;
}

export interface ParsedBindings {
  presetName: string;
  keyboardLayout: string;
  actions: Map<string, StandardBindingInfo>;
}

const BINDS_VERSION_REGEX = /\.(\d+)\.(\d+)\.binds$/i;

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  processEntities: false,
  allowBooleanAttributes: true,
  isArray: (name) => name === "Modifier"
});

export function parseStartPresetContent(content: string): string[] {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function parseSlot(node: unknown): KeySlot | undefined {
  if (!node || typeof node !== "object") {
    return undefined;
  }
  const obj = node as Record<string, unknown>;
  const device = typeof obj["@_Device"] === "string" ? obj["@_Device"] : "";
  const key = typeof obj["@_Key"] === "string" ? obj["@_Key"] : "";
  if (!device || !key) {
    return undefined;
  }

  const modifiers: KeyModifier[] = [];
  const rawMods = obj.Modifier;
  if (Array.isArray(rawMods)) {
    for (const mod of rawMods) {
      if (mod && typeof mod === "object") {
        const modObj = mod as Record<string, unknown>;
        const modDevice = typeof modObj["@_Device"] === "string" ? modObj["@_Device"] : "";
        const modKey = typeof modObj["@_Key"] === "string" ? modObj["@_Key"] : "";
        if (modDevice && modKey) {
          modifiers.push({ device: modDevice, key: modKey });
        }
      }
    }
  }

  return { device, key, modifiers };
}

export function parseBindsXml(xmlContent: string): ParsedBindings {
  const parsed = xmlParser.parse(xmlContent) as { Root?: Record<string, unknown> };
  const root = parsed.Root ?? {};
  const presetName = typeof root["@_PresetName"] === "string" ? root["@_PresetName"] : "Custom";
  const keyboardLayout =
    typeof root.KeyboardLayout === "string" && root.KeyboardLayout.length > 0
      ? root.KeyboardLayout
      : "en-US";

  const actions = new Map<string, StandardBindingInfo>();

  for (const [key, value] of Object.entries(root)) {
    if (key.startsWith("@_") || !value || typeof value !== "object") {
      continue;
    }
    const obj = value as Record<string, unknown>;
    if ("Primary" in obj || "Secondary" in obj) {
      actions.set(key, {
        primary: parseSlot(obj.Primary),
        secondary: parseSlot(obj.Secondary)
      });
    }
  }

  return { presetName, keyboardLayout, actions };
}

export function findHighestVersionBindsFile(directory: string, presetName: string): string | null {
  if (!directory || !presetName || !fs.existsSync(directory)) {
    return null;
  }

  try {
    const prefix = `${presetName}.`;
    const candidates = fs
      .readdirSync(directory)
      .filter((file) => file.toLowerCase().startsWith(prefix.toLowerCase()) && file.toLowerCase().endsWith(".binds"))
      .map((file) => {
        const match = BINDS_VERSION_REGEX.exec(file);
        if (!match) return null;
        return {
          fullPath: path.join(directory, file),
          major: Number.parseInt(match[1], 10),
          minor: Number.parseInt(match[2], 10)
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => (b.major !== a.major ? b.major - a.major : b.minor - a.minor));

    if (candidates.length > 0) {
      return candidates[0].fullPath;
    }
  } catch {
    // Fall through to unversioned fallback
  }

  const fallback = path.join(directory, `${presetName}.binds`);
  return fs.existsSync(fallback) ? fallback : null;
}

function findControlSchemeDirs(): string[] {
  const dirs: string[] = [];
  const programFilesX86 = process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)";
  const programData = process.env.ProgramData ?? "C:\\ProgramData";

  // Steam libraryfolders.vdf discovery
  const steamVdf = path.join(programFilesX86, "Steam", "steamapps", "libraryfolders.vdf");
  const steamRoots = new Set<string>([path.join(programFilesX86, "Steam")]);
  if (fs.existsSync(steamVdf)) {
    try {
      const content = fs.readFileSync(steamVdf, "utf8");
      const matches = content.matchAll(/"path"\s+"([^"]+)"/gi);
      for (const m of matches) {
        steamRoots.add(m[1].replace(/\\\\/g, "\\"));
      }
    } catch {
      // Ignore VDF parse errors
    }
  }

  const productSubdirs = [
    "elite-dangerous-odyssey-64",
    "elite-dangerous-64",
    "FORC-FDEV-DO-38-IN-40"
  ];

  for (const root of steamRoots) {
    for (const sub of productSubdirs) {
      const candidate = path.join(root, "steamapps", "common", "Elite Dangerous", "Products", sub, "ControlSchemes");
      if (fs.existsSync(candidate)) {
        dirs.push(candidate);
      }
    }
  }

  // Epic Games manifests discovery
  const epicManifestDir = path.join(programData, "Epic", "EpicGamesLauncher", "Data", "Manifests");
  if (fs.existsSync(epicManifestDir)) {
    try {
      for (const file of fs.readdirSync(epicManifestDir).filter((f) => f.endsWith(".item"))) {
        const raw = JSON.parse(fs.readFileSync(path.join(epicManifestDir, file), "utf8")) as {
          DisplayName?: string;
          InstallLocation?: string;
        };
        const displayName = raw.DisplayName?.toLowerCase() ?? "";
        if (displayName.includes("elite") && displayName.includes("dangerous") && raw.InstallLocation) {
          for (const sub of productSubdirs) {
            const candidate = path.join(raw.InstallLocation, "Products", sub, "ControlSchemes");
            if (fs.existsSync(candidate)) {
              dirs.push(candidate);
            }
          }
        }
      }
    } catch {
      // Ignore Epic manifest read errors
    }
  }

  return dirs;
}

export class BindingsManager {
  private readonly bindings = new Map<BindingType, ParsedBindings>();
  private watcher: fs.FSWatcher | null = null;
  private reloadTimer: NodeJS.Timeout | null = null;
  private readonly localBindingsDir: string;

  constructor(localBindingsDir?: string) {
    const localAppData = process.env.LOCALAPPDATA ?? "";
    this.localBindingsDir =
      localBindingsDir ?? path.join(localAppData, "Frontier Developments", "Elite Dangerous", "Options", "Bindings");
  }

  public start(): void {
    this.reload();

    if (fs.existsSync(this.localBindingsDir)) {
      try {
        this.watcher = fs.watch(this.localBindingsDir, () => {
          if (this.reloadTimer) clearTimeout(this.reloadTimer);
          this.reloadTimer = setTimeout(() => this.reload(), 150);
        });
      } catch (err) {
        streamDeck.logger.warn(`Failed to watch bindings directory: ${String(err)}`);
      }
    }
  }

  public stop(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
    if (this.reloadTimer) {
      clearTimeout(this.reloadTimer);
      this.reloadTimer = null;
    }
  }

  public reload(): void {
    if (!fs.existsSync(this.localBindingsDir)) {
      streamDeck.logger.warn(`Elite bindings directory not found: ${this.localBindingsDir}`);
      return;
    }

    const startPreset4 = path.join(this.localBindingsDir, "StartPreset.4.start");
    const startPreset = fs.existsSync(startPreset4)
      ? startPreset4
      : path.join(this.localBindingsDir, "StartPreset.start");

    if (!fs.existsSync(startPreset)) {
      streamDeck.logger.warn(`StartPreset file not found in ${this.localBindingsDir}`);
      return;
    }

    try {
      const presetNames = parseStartPresetContent(fs.readFileSync(startPreset, "utf8"));
      if (presetNames.length === 0) {
        streamDeck.logger.warn(`StartPreset file is empty: ${startPreset}`);
        return;
      }

      const fallbackDirs = findControlSchemeDirs();

      if (presetNames.length >= 4) {
        this.loadBindingSlot(BindingType.General, presetNames[0], fallbackDirs);
        this.loadBindingSlot(BindingType.Ship, presetNames[1], fallbackDirs);
        this.loadBindingSlot(BindingType.Srv, presetNames[2], fallbackDirs);
        const onFootOk = this.loadBindingSlot(BindingType.OnFoot, presetNames[3], fallbackDirs);
        if (!onFootOk) {
          this.loadBindingSlot(BindingType.OnFoot, presetNames[2], fallbackDirs);
        }
      } else {
        const preset = presetNames[0];
        this.loadBindingSlot(BindingType.General, preset, fallbackDirs);
        this.loadBindingSlot(BindingType.Ship, preset, fallbackDirs);
        this.loadBindingSlot(BindingType.Srv, preset, fallbackDirs);
        this.loadBindingSlot(BindingType.OnFoot, preset, fallbackDirs);
      }
    } catch (err) {
      streamDeck.logger.error(`Failed to reload Elite key bindings: ${String(err)}`);
    }
  }

  private loadBindingSlot(type: BindingType, presetName: string, fallbackDirs: string[]): boolean {
    let bindsFile = findHighestVersionBindsFile(this.localBindingsDir, presetName);
    if (!bindsFile) {
      for (const dir of fallbackDirs) {
        bindsFile = findHighestVersionBindsFile(dir, presetName);
        if (bindsFile) break;
      }
    }

    if (!bindsFile) {
      streamDeck.logger.warn(`Bindings file not found for preset '${presetName}' (slot ${BindingType[type]})`);
      return false;
    }

    try {
      const xml = fs.readFileSync(bindsFile, "utf8");
      const parsed = parseBindsXml(xml);
      this.bindings.set(type, parsed);
      streamDeck.logger.info(`Loaded ${BindingType[type]} bindings from ${path.basename(bindsFile)} (layout: ${parsed.keyboardLayout})`);
      return true;
    } catch (err) {
      streamDeck.logger.error(`Failed to parse bindings file ${bindsFile}: ${String(err)}`);
      return false;
    }
  }

  public getBinding(type: BindingType, actionName: string): StandardBindingInfo | undefined {
    return this.bindings.get(type)?.actions.get(actionName);
  }

  public getKeyboardLayout(): string {
    return (
      this.bindings.get(BindingType.OnFoot)?.keyboardLayout ??
      this.bindings.get(BindingType.Ship)?.keyboardLayout ??
      "en-US"
    );
  }
}

export const bindingsManager = new BindingsManager();
