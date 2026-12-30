import { action, type KeyDownEvent } from "@elgato/streamdeck";
import { bindingsManager, BindingType } from "../elite/bindings.js";
import { eliteState } from "../elite/eliteData.js";
import { loadImageDataUri, renderCounterButtonImage } from "../native/imageRenderer.js";
import { playWavSound, sendKeypress } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type HyperspaceSettings = {
  function?: string;
  primaryImage?: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  primaryColor?: string;
  secondaryColor?: string;
  tertiaryColor?: string;
  clickSound?: string;
  errorSound?: string;
};

@action({ UUID: "com.goover.elite.hyperspace" })
export class HyperspaceAction extends BaseStatefulEliteAction<HyperspaceSettings> {
  protected override renderImage(settings: HyperspaceSettings): string | null {
    const fn = settings.function ?? "";
    const isDisabled = eliteState.isFsdDisabled();

    let imagePath = settings.primaryImage;
    let color = settings.primaryColor;

    if (isDisabled) {
      imagePath = settings.tertiaryImage || settings.primaryImage || settings.secondaryImage;
      color = settings.tertiaryColor;
    } else if (
      ((fn === "HYPERSUPERCOMBINATION" || fn === "HYPERSPACE") && !eliteState.status.fsdJump) ||
      (fn === "SUPERCRUISE" && !eliteState.status.supercruise)
    ) {
      imagePath = settings.secondaryImage || settings.primaryImage;
      color = settings.secondaryColor;
    }

    if (!imagePath) return null;

    const showJumps =
      fn !== "SUPERCRUISE" &&
      eliteState.starSystem !== eliteState.fsdTargetName &&
      eliteState.remainingJumpsInRoute > 0;

    if (showJumps) {
      return renderCounterButtonImage(imagePath, eliteState.remainingJumpsInRoute, color);
    }

    return loadImageDataUri(imagePath)?.dataUri ?? null;
  }

  public override async onKeyDown(ev: KeyDownEvent<HyperspaceSettings>): Promise<void> {
    const settings = ev.payload.settings;
    if (!eliteState.isFsdDisabled()) {
      switch (settings.function) {
        case "HYPERSUPERCOMBINATION":
          await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "HyperSuperCombination"));
          break;
        case "SUPERCRUISE":
          await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "Supercruise"));
          break;
        case "HYPERSPACE":
          await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "Hyperspace"));
          break;
      }
      playWavSound(settings.clickSound);
    } else {
      playWavSound(settings.errorSound);
    }
  }
}
