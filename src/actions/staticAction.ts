import { action, type KeyDownEvent, SingletonAction } from "@elgato/streamdeck";
import { executeEliteFunction } from "../elite/eliteKeys.js";
import { playWavSound } from "../native/windowsNative.js";

export type StaticSettings = {
  function?: string;
  clickSound?: string;
};

@action({ UUID: "com.goover.elite.static" })
export class StaticAction extends SingletonAction<StaticSettings> {
  public override async onKeyDown(ev: KeyDownEvent<StaticSettings>): Promise<void> {
    await executeEliteFunction(ev.payload.settings.function);
    playWavSound(ev.payload.settings.clickSound);
  }
}
