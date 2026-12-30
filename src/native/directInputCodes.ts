import type { StandardBindingInfo } from "../elite/bindings.js";

/**
 * DirectInput hardware scancodes (from dinput.h).
 * Extended keys have values >= 0x80 and must be sent with KEYEVENTF_EXTENDEDKEY + (code & 0x7F).
 */
export const DIRECT_INPUT_CODES: Record<string, number> = {
  DIKESCAPE: 0x01,
  DIK1: 0x02,
  DIK2: 0x03,
  DIK3: 0x04,
  DIK4: 0x05,
  DIK5: 0x06,
  DIK6: 0x07,
  DIK7: 0x08,
  DIK8: 0x09,
  DIK9: 0x0a,
  DIK0: 0x0b,
  DIKMINUS: 0x0c,
  DIKEQUALS: 0x0d,
  DIKBACK: 0x0e,
  DIKBACKSPACE: 0x0e,
  DIKTAB: 0x0f,
  DIKQ: 0x10,
  DIKW: 0x11,
  DIKE: 0x12,
  DIKR: 0x13,
  DIKT: 0x14,
  DIKY: 0x15,
  DIKU: 0x16,
  DIKI: 0x17,
  DIKO: 0x18,
  DIKP: 0x19,
  DIKLBRACKET: 0x1a,
  DIKLEFTBRACKET: 0x1a,
  DIKRBRACKET: 0x1b,
  DIKRIGHTBRACKET: 0x1b,
  DIKRETURN: 0x1c,
  DIKENTER: 0x1c,
  DIKLCONTROL: 0x1d,
  DIKA: 0x1e,
  DIKS: 0x1f,
  DIKD: 0x20,
  DIKF: 0x21,
  DIKG: 0x22,
  DIKH: 0x23,
  DIKJ: 0x24,
  DIKK: 0x25,
  DIKL: 0x26,
  DIKSEMICOLON: 0x27,
  DIKAPOSTROPHE: 0x28,
  DIKGRAVE: 0x29,
  DIKLSHIFT: 0x2a,
  DIKBACKSLASH: 0x2b,
  DIKZ: 0x2c,
  DIKX: 0x2d,
  DIKC: 0x2e,
  DIKV: 0x2f,
  DIKB: 0x30,
  DIKN: 0x31,
  DIKM: 0x32,
  DIKCOMMA: 0x33,
  DIKPERIOD: 0x34,
  DIKSLASH: 0x35,
  DIKRSHIFT: 0x36,
  DIKMULTIPLY: 0x37,
  DIKNUMPADSTAR: 0x37,
  DIKNUMPADMULTIPLY: 0x37,
  DIKLMENU: 0x38,
  DIKLALT: 0x38,
  DIKSPACE: 0x39,
  DIKCAPITAL: 0x3a,
  DIKCAPSLOCK: 0x3a,
  DIKF1: 0x3b,
  DIKF2: 0x3c,
  DIKF3: 0x3d,
  DIKF4: 0x3e,
  DIKF5: 0x3f,
  DIKF6: 0x40,
  DIKF7: 0x41,
  DIKF8: 0x42,
  DIKF9: 0x43,
  DIKF10: 0x44,
  DIKNUMLOCK: 0x45,
  DIKSCROLL: 0x46,
  DIKNUMPAD7: 0x47,
  DIKNUMPAD8: 0x48,
  DIKNUMPAD9: 0x49,
  DIKSUBTRACT: 0x4a,
  DIKNUMPADMINUS: 0x4a,
  DIKNUMPADSUBTRACT: 0x4a,
  DIKNUMPAD4: 0x4b,
  DIKNUMPAD5: 0x4c,
  DIKNUMPAD6: 0x4d,
  DIKADD: 0x4e,
  DIKNUMPADPLUS: 0x4e,
  DIKNUMPADADD: 0x4e,
  DIKNUMPAD1: 0x4f,
  DIKNUMPAD2: 0x50,
  DIKNUMPAD3: 0x51,
  DIKNUMPAD0: 0x52,
  DIKDECIMAL: 0x53,
  DIKNUMPADPERIOD: 0x53,
  DIKNUMPADDECIMAL: 0x53,
  DIKPRINTSCREEN: 0x54,
  DIKOEM102: 0x56,
  DIKF11: 0x57,
  DIKF12: 0x58,
  DIKF13: 0x64,
  DIKF14: 0x65,
  DIKF15: 0x66,
  DIKF16: 0x67,
  DIKF17: 0x68,
  DIKF18: 0x69,
  DIKF19: 0x6a,
  DIKF20: 0x6b,
  DIKF21: 0x6c,
  DIKF22: 0x6d,
  DIKF23: 0x6e,
  DIKF24: 0x76,
  DIKNUMPADEQUALS: 0x8d,
  DIKPREVTRACK: 0x90,
  DIKAT: 0x91,
  DIKCOLON: 0x92,
  DIKUNDERLINE: 0x93,
  DIKSTOP: 0x95,
  DIKNEXTTRACK: 0x99,
  DIKNUMPADENTER: 0x9c,
  DIKRCONTROL: 0x9d,
  DIKMUTE: 0xa0,
  DIKCALCULATOR: 0xa1,
  DIKPLAYPAUSE: 0xa2,
  DIKMEDIASTOP: 0xa4,
  DIKVOLUMEDOWN: 0xae,
  DIKVOLUMEUP: 0xb0,
  DIKNUMPADCOMMA: 0xb3,
  DIKDIVIDE: 0xb5,
  DIKNUMPADSLASH: 0xb5,
  DIKNUMPADDIVIDE: 0xb5,
  DIKSYSRQ: 0xb7,
  DIKRMENU: 0xb8,
  DIKRALT: 0xb8,
  DIKPAUSE: 0xc5,
  DIKHOME: 0xc7,
  DIKUP: 0xc8,
  DIKUPARROW: 0xc8,
  DIKPRIOR: 0xc9,
  DIKPAGEUP: 0xc9,
  DIKPGUP: 0xc9,
  DIKLEFT: 0xcb,
  DIKLEFTARROW: 0xcb,
  DIKRIGHT: 0xcd,
  DIKRIGHTARROW: 0xcd,
  DIKEND: 0xcf,
  DIKDOWN: 0xd0,
  DIKDOWNARROW: 0xd0,
  DIKNEXT: 0xd1,
  DIKPAGEDOWN: 0xd1,
  DIKPGDN: 0xd1,
  DIKINSERT: 0xd2,
  DIKDELETE: 0xd3,
  DIKLWIN: 0xdb,
  DIKRWIN: 0xdc,
  DIKAPPS: 0xdd
};

const LAYOUT_REMAP: Record<string, Record<string, string>> = {
  "en-GB": {
    DIKHASH: "DIKBACKSLASH"
  },
  "fr-FR": {
    DIKSUPERSCRIPTTWO: "DIKGRAVE",
    DIKAMPERSAND: "DIK1",
    "DIKÉ": "DIK2",
    DIKDOUBLEQUOTE: "DIK3",
    DIKAPOSTROPHE: "DIK4",
    DIKLEFTPARENTHESIS: "DIK5",
    DIKMINUS: "DIK6",
    "DIKÈ": "DIK7",
    DIKUNDERLINE: "DIK8",
    "DIKÇ": "DIK9",
    "DIKÀ": "DIK0",
    DIKRIGHTPARENTHESIS: "DIKMINUS",
    DIKA: "DIKQ",
    DIKZ: "DIKW",
    DIKCIRCUMFLEX: "DIKLEFTBRACKET",
    DIKDOLLAR: "DIKRIGHTBRACKET",
    DIKASTERISK: "DIKBACKSLASH",
    DIKQ: "DIKA",
    DIKM: "DIKSEMICOLON",
    "DIKÙ": "DIKAPOSTROPHE",
    DIKW: "DIKZ",
    DIKCOMMA: "DIKM",
    DIKSEMICOLON: "DIKCOMMA",
    DIKCOLON: "DIKPERIOD",
    DIKEXCLAMATIONPOINT: "DIKSLASH"
  },
  "de-DE": {
    DIKCIRCUMFLEX: "DIKGRAVE",
    "DIKß": "DIKMINUS",
    DIKACUTE: "DIKEQUALS",
    DIKZ: "DIKY",
    "DIKÜ": "DIKLEFTBRACKET",
    DIKPLUS: "DIKRIGHTBRACKET",
    DIKHASH: "DIKBACKSLASH",
    "DIKÖ": "DIKSEMICOLON",
    "DIKÄ": "DIKAPOSTROPHE",
    DIKY: "DIKZ",
    DIKMINUS: "DIKSLASH"
  },
  "de-CH": {
    "DIK§": "DIKGRAVE",
    DIKAPOSTROPHE: "DIKMINUS",
    DIKCIRCUMFLEX: "DIKEQUALS",
    DIKZ: "DIKY",
    "DIKÜ": "DIKLEFTBRACKET",
    DIKUMLAUT: "DIKRIGHTBRACKET",
    DIKDOLLAR: "DIKBACKSLASH",
    "DIKÖ": "DIKSEMICOLON",
    "DIKÄ": "DIKAPOSTROPHE",
    DIKY: "DIKZ",
    DIKMINUS: "DIKSLASH"
  },
  "da-DK": {
    DIKHALF: "DIKGRAVE",
    DIKPLUS: "DIKMINUS",
    DIKACUTE: "DIKEQUALS",
    "DIKÅ": "DIKLEFTBRACKET",
    DIKUMLAUT: "DIKRIGHTBRACKET",
    DIKAPOSTROPHE: "DIKBACKSLASH",
    "DIKÆ": "DIKSEMICOLON",
    "DIKØ": "DIKAPOSTROPHE",
    DIKMINUS: "DIKSLASH"
  },
  "it-IT": {
    DIKBACKSLASH: "DIKGRAVE",
    DIKAPOSTROPHE: "DIKMINUS",
    "DIKÌ": "DIKEQUALS",
    "DIKÈ": "DIKLEFTBRACKET",
    DIKPLUS: "DIKRIGHTBRACKET",
    "DIKÙ": "DIKBACKSLASH",
    "DIKÒ": "DIKSEMICOLON",
    "DIKÀ": "DIKAPOSTROPHE",
    DIKMINUS: "DIKSLASH"
  },
  "pt-PT": {
    DIKBACKSLASH: "DIKGRAVE",
    DIKAPOSTROPHE: "DIKMINUS",
    "DIK«": "DIKEQUALS",
    DIKPLUS: "DIKLEFTBRACKET",
    DIKACUTE: "DIKRIGHTBRACKET",
    DIKTILDE: "DIKBACKSLASH",
    "DIKÇ": "DIKSEMICOLON",
    "DIKº": "DIKAPOSTROPHE",
    DIKMINUS: "DIKSLASH"
  }
};

export function normalizeEliteKeyName(eliteKey: string): string {
  let key = eliteKey.replace(/^Key_/i, "DIK").replace(/_/g, "");
  key = key
    .replace(/Subtract/g, "MINUS")
    .replace(/Add/g, "PLUS")
    .replace(/Divide/g, "SLASH")
    .replace(/Decimal/g, "PERIOD")
    .replace(/Multiply/g, "STAR")
    .replace(/^DIKEnter$/i, "DIKRETURN")
    .replace(/Backspace/g, "BACK")
    .replace(/UpArrow/g, "UP")
    .replace(/DownArrow/g, "DOWN")
    .replace(/LeftArrow/g, "LEFT")
    .replace(/RightArrow/g, "RIGHT")
    .replace(/LeftAlt/g, "LMENU")
    .replace(/RightAlt/g, "RMENU")
    .replace(/RightControl/g, "RCONTROL")
    .replace(/LeftControl/g, "LCONTROL")
    .replace(/RightShift/g, "RSHIFT")
    .replace(/LeftShift/g, "LSHIFT");

  return key.toUpperCase();
}

export function resolveDirectInputScanCode(eliteKey: string, keyboardLayout = "en-US"): number | null {
  let token = normalizeEliteKeyName(eliteKey);
  const remap = LAYOUT_REMAP[keyboardLayout];
  if (remap && remap[token]) {
    token = remap[token];
  }
  return DIRECT_INPUT_CODES[token] ?? null;
}

export interface ResolvedKeyCombo {
  modifiers: number[];
  key: number;
}

export function resolveBindingToScanCodes(
  binding: StandardBindingInfo | undefined,
  keyboardLayout = "en-US"
): ResolvedKeyCombo | null {
  if (!binding) {
    return null;
  }

  const slot =
    binding.primary?.device === "Keyboard"
      ? binding.primary
      : binding.secondary?.device === "Keyboard"
        ? binding.secondary
        : undefined;

  if (!slot || !slot.key) {
    return null;
  }

  const key = resolveDirectInputScanCode(slot.key, keyboardLayout);
  if (key === null) {
    return null;
  }

  const modifiers: number[] = [];
  for (const mod of slot.modifiers) {
    if (mod.device === "Keyboard" && mod.key) {
      const modCode = resolveDirectInputScanCode(mod.key, keyboardLayout);
      if (modCode !== null) {
        modifiers.push(modCode);
      }
    }
  }

  return { modifiers, key };
}
