import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import streamDeck from "@elgato/streamdeck";
import koffi from "koffi";
import type { StandardBindingInfo } from "../elite/bindings.js";
import { bindingsManager } from "../elite/bindings.js";
import { resolveBindingToScanCodes } from "./directInputCodes.js";

const INPUT_KEYBOARD = 1;
const KEYEVENTF_EXTENDEDKEY = 0x0001;
const KEYEVENTF_KEYUP = 0x0002;
const KEYEVENTF_SCANCODE = 0x0008;

const SND_ASYNC = 0x0001;
const SND_NODEFAULT = 0x0002;
const SND_FILENAME = 0x00020000;

const KEY_HOLD_DELAY_MS = 40;
const REPEAT_GAP_MS = 20;

interface Win32Api {
  sendInput: (cInputs: number, pInputs: unknown[], cbSize: number) => number;
  inputStructSize: number;
  playSoundW: (pszSound: string | null, hmod: unknown, fdwSound: number) => number;
  shGetKnownFolderPath: (rfid: Uint8Array, dwFlags: number, hToken: unknown, ppszPath: [unknown]) => number;
  coTaskMemFree: (pv: unknown) => void;
}

let cachedApi: Win32Api | null = null;

function initWin32Api(): Win32Api | null {
  if (process.platform !== "win32") {
    return null;
  }
  if (cachedApi) {
    return cachedApi;
  }

  try {
    const user32 = koffi.load("user32.dll");
    const winmm = koffi.load("winmm.dll");
    const shell32 = koffi.load("shell32.dll");
    const ole32 = koffi.load("ole32.dll");

    // On x64 Windows, sizeof(INPUT) MUST be 40 bytes:
    // 4 (type) + 4 (alignment) + 32 (union max = MOUSEINPUT/KEYBDINPUT+pad)
    const KEYBDINPUT_PADDED = koffi.struct("KEYBDINPUT_PADDED", {
      wVk: "uint16",
      wScan: "uint16",
      dwFlags: "uint32",
      time: "uint32",
      _pad0: "uint32",
      dwExtraInfo: "uint64",
      _unionPad: "uint64"
    });

    const INPUT = koffi.struct("INPUT", {
      type: "uint32",
      _pad: "uint32",
      ki: KEYBDINPUT_PADDED
    });

    const inputStructSize = koffi.sizeof(INPUT);
    const sendInput = user32.func("uint32 __stdcall SendInput(uint32 cInputs, INPUT *pInputs, int32 cbSize)");
    const playSoundW = winmm.func("int32 __stdcall PlaySoundW(str16 pszSound, void *hmod, uint32 fdwSound)");
    const shGetKnownFolderPath = shell32.func(
      "int32 __stdcall SHGetKnownFolderPath(const uint8 *rfid, uint32 dwFlags, void *hToken, _Out_ void **ppszPath)"
    );
    const coTaskMemFree = ole32.func("void __stdcall CoTaskMemFree(void *pv)");

    cachedApi = {
      sendInput,
      inputStructSize,
      playSoundW,
      shGetKnownFolderPath,
      coTaskMemFree
    };
    return cachedApi;
  } catch (err) {
    streamDeck.logger.error(`Failed to initialize Win32 FFI via koffi: ${String(err)}`);
    return null;
  }
}

function buildKeyboardInput(scanCode: number, isKeyUp: boolean) {
  const isExtended = scanCode >= 0x80;
  const hwScan = isExtended ? scanCode & 0x7f : scanCode;
  let flags = KEYEVENTF_SCANCODE;
  if (isExtended) {
    flags |= KEYEVENTF_EXTENDEDKEY;
  }
  if (isKeyUp) {
    flags |= KEYEVENTF_KEYUP;
  }

  return {
    type: INPUT_KEYBOARD,
    _pad: 0,
    ki: {
      wVk: 0,
      wScan: hwScan,
      dwFlags: flags,
      time: 0,
      _pad0: 0,
      dwExtraInfo: 0,
      _unionPad: 0
    }
  };
}

function dispatchKeyEvent(scanCode: number, isKeyUp: boolean): void {
  const api = initWin32Api();
  if (!api) return;
  const input = buildKeyboardInput(scanCode, isKeyUp);
  api.sendInput(1, [input], api.inputStructSize);
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function sendScanCodeDown(modifiers: number[], key: number): Promise<void> {
  for (const mod of modifiers) {
    dispatchKeyEvent(mod, false);
    await sleep(KEY_HOLD_DELAY_MS);
  }
  dispatchKeyEvent(key, false);
}

export async function sendScanCodeUp(modifiers: number[], key: number): Promise<void> {
  dispatchKeyEvent(key, true);
  for (let i = modifiers.length - 1; i >= 0; i--) {
    await sleep(KEY_HOLD_DELAY_MS);
    dispatchKeyEvent(modifiers[i], true);
  }
}

export async function sendKeypress(binding: StandardBindingInfo | undefined, repeatCount = 1): Promise<void> {
  const combo = resolveBindingToScanCodes(binding, bindingsManager.getKeyboardLayout());
  if (!combo) {
    return;
  }

  for (let i = 0; i < repeatCount; i++) {
    if (i > 0) {
      await sleep(REPEAT_GAP_MS);
    }
    await sendScanCodeDown(combo.modifiers, combo.key);
    await sleep(KEY_HOLD_DELAY_MS);
    await sendScanCodeUp(combo.modifiers, combo.key);
  }
}

export async function sendKeyDown(binding: StandardBindingInfo | undefined): Promise<void> {
  const combo = resolveBindingToScanCodes(binding, bindingsManager.getKeyboardLayout());
  if (!combo) return;
  await sendScanCodeDown(combo.modifiers, combo.key);
}

export async function sendKeyUp(binding: StandardBindingInfo | undefined): Promise<void> {
  const combo = resolveBindingToScanCodes(binding, bindingsManager.getKeyboardLayout());
  if (!combo) return;
  await sendScanCodeUp(combo.modifiers, combo.key);
}

export function playWavSound(filePath: string | undefined): void {
  if (!filePath || !fs.existsSync(filePath)) {
    return;
  }
  const api = initWin32Api();
  if (!api) return;

  try {
    api.playSoundW(filePath, null, SND_FILENAME | SND_ASYNC | SND_NODEFAULT);
  } catch (err) {
    streamDeck.logger.warn(`Failed to play WAV sound ${filePath}: ${String(err)}`);
  }
}

// FOLDERID_SavedGames: {4C5C32FF-BB9D-43B0-B5B4-2D72E54EAAA4}
const SAVED_GAMES_GUID = new Uint8Array([
  0xff, 0x32, 0x5c, 0x4c, 0x9d, 0xbb, 0xb0, 0x43, 0xb5, 0xb4, 0x2d, 0x72, 0xe5, 0x4e, 0xaa, 0xa4
]);

export function getSavedGamesFolder(): string {
  const api = initWin32Api();
  if (api) {
    const outPtr: [unknown] = [null];
    try {
      const hr = api.shGetKnownFolderPath(SAVED_GAMES_GUID, 0, null, outPtr);
      if (hr >= 0 && outPtr[0]) {
        const resolved = koffi.decode(outPtr[0], "str16") as string;
        if (resolved) {
          return resolved;
        }
      }
    } catch {
      // Fallback below
    } finally {
      if (outPtr[0]) {
        api.coTaskMemFree(outPtr[0]);
      }
    }
  }

  return path.join(os.homedir(), "Saved Games");
}
