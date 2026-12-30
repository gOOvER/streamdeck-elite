import { action, type KeyDownEvent } from "@elgato/streamdeck";
import { bindingsManager, BindingType } from "../elite/bindings.js";
import { eliteState } from "../elite/eliteData.js";
import { loadImageDataUri, renderCounterButtonImage } from "../native/imageRenderer.js";
import { playWavSound, sendKeypress } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type RouteSettings = {
  primaryImage?: string;
  tertiaryImage?: string;
  primaryColor?: string;
  tertiaryColor?: string;
  clickSound?: string;
  errorSound?: string;
};

@action({ UUID: "com.goover.elite.route" })
export class RouteAction extends BaseStatefulEliteAction<RouteSettings> {
  protected override renderImage(settings: RouteSettings): string | null {
    const remaining = eliteState.remainingJumpsInRoute;
    const isDisabled = remaining === 0;
    const imagePath = isDisabled
      ? settings.tertiaryImage || settings.primaryImage
      : settings.primaryImage || settings.tertiaryImage;
    const color = isDisabled ? settings.tertiaryColor : settings.primaryColor;

    if (!imagePath) return null;

    if (eliteState.starSystem !== eliteState.fsdTargetName && remaining > 0) {
      return renderCounterButtonImage(imagePath, remaining, color);
    }
    return loadImageDataUri(imagePath)?.dataUri ?? null;
  }

  public override async onKeyDown(ev: KeyDownEvent<RouteSettings>): Promise<void> {
    const settings = ev.payload.settings;
    if (eliteState.remainingJumpsInRoute > 0) {
      await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "TargetNextRouteSystem"));
      playWavSound(settings.clickSound);
    } else {
      playWavSound(settings.errorSound);
    }
  }
}
