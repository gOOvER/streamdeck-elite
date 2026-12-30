import { action, type KeyDownEvent } from "@elgato/streamdeck";
import { bindingsManager, BindingType } from "../elite/bindings.js";
import { eliteState } from "../elite/eliteData.js";
import { switchToFireGroup } from "../elite/eliteKeys.js";
import { loadImageDataUri, renderCounterButtonImage } from "../native/imageRenderer.js";
import { playWavSound, sendKeypress, sleep } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type LimpetSettings = {
  firegroup?: string;
  fire?: string;
  primaryImage?: string;
  secondaryImage?: string;
  primaryColor?: string;
  secondaryColor?: string;
  clickSound?: string;
  errorSound?: string;
};

@action({ UUID: "com.goover.elite.limpet" })
export class LimpetAction extends BaseStatefulEliteAction<LimpetSettings> {
  protected override renderImage(settings: LimpetSettings): string | null {
    const isEnabled = eliteState.limpetCount > 0 && !eliteState.isFiregroupDisabled();
    const imagePath = isEnabled
      ? settings.primaryImage || settings.secondaryImage
      : settings.secondaryImage || settings.primaryImage;
    const color = isEnabled ? settings.primaryColor : settings.secondaryColor;

    if (!imagePath) return null;

    if (eliteState.limpetCount > 0) {
      return renderCounterButtonImage(imagePath, eliteState.limpetCount, color);
    }
    return loadImageDataUri(imagePath)?.dataUri ?? null;
  }

  public override async onKeyDown(ev: KeyDownEvent<LimpetSettings>): Promise<void> {
    const settings = ev.payload.settings;
    const isEnabled = eliteState.limpetCount > 0 && !eliteState.isFiregroupDisabled();

    if (!isEnabled) {
      playWavSound(settings.errorSound);
      return;
    }

    const targetGroup = Number.parseInt(settings.firegroup ?? "", 10);
    if (!Number.isNaN(targetGroup)) {
      await switchToFireGroup(targetGroup);
      await sleep(70);
    }

    const fireBindingName = settings.fire === "SECONDARY" ? "SecondaryFire" : "PrimaryFire";
    await sendKeypress(bindingsManager.getBinding(BindingType.Ship, fireBindingName));
    playWavSound(settings.clickSound);
  }
}
