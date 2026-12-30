import { action, type KeyDownEvent } from "@elgato/streamdeck";
import { bindingsManager, BindingType } from "../elite/bindings.js";
import { eliteState } from "../elite/eliteData.js";
import { StatusGuiFocus } from "../elite/statusFlags.js";
import { loadImageDataUri } from "../native/imageRenderer.js";
import { playWavSound, sendKeypress, sleep } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type FssSettings = {
  primaryImage?: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  clickSound?: string;
  errorSound?: string;
  dontSwitchToCombatMode?: boolean;
};

@action({ UUID: "com.goover.elite.fss" })
export class FssAction extends BaseStatefulEliteAction<FssSettings> {
  protected override renderImage(settings: FssSettings): string | null {
    let imagePath = settings.primaryImage;
    if (!eliteState.status.supercruise) {
      imagePath = settings.tertiaryImage || settings.primaryImage;
    } else if (eliteState.status.guiFocus !== StatusGuiFocus.FSSMode) {
      imagePath = settings.secondaryImage || settings.primaryImage;
    }
    return loadImageDataUri(imagePath)?.dataUri ?? null;
  }

  public override async onKeyDown(ev: KeyDownEvent<FssSettings>): Promise<void> {
    const settings = ev.payload.settings;
    if (eliteState.status.supercruise) {
      if (eliteState.status.guiFocus === StatusGuiFocus.FSSMode) {
        await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "ExplorationFSSQuit"));
        if (!settings.dontSwitchToCombatMode && eliteState.status.hudInAnalysisMode) {
          await sleep(300);
          await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "PlayerHUDModeToggle"));
        }
      } else {
        if (!eliteState.status.hudInAnalysisMode) {
          await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "PlayerHUDModeToggle"));
          await sleep(100);
        }
        await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "ExplorationFSSEnter"));
      }
      playWavSound(settings.clickSound);
    } else {
      playWavSound(settings.errorSound);
    }
  }
}
