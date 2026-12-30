import { action, type KeyDownEvent } from "@elgato/streamdeck";
import { bindingsManager, BindingType } from "../elite/bindings.js";
import { eliteState } from "../elite/eliteData.js";
import { loadImageDataUri } from "../native/imageRenderer.js";
import { playWavSound, sendKeypress } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type AlarmSettings = {
  function?: string;
  primaryImage?: string;
  secondaryImage?: string;
  clickSound?: string;
};

@action({ UUID: "com.goover.elite.alarm" })
export class AlarmAction extends BaseStatefulEliteAction<AlarmSettings> {
  constructor() {
    super();
    // Periodically clear UnderAttack alarm after 20s timeout
    setInterval(() => {
      if (eliteState.underAttack && !eliteState.isUnderAttack()) {
        void this.refreshAll();
      }
    }, 1000);
  }

  protected override renderImage(settings: AlarmSettings): string | null {
    let isPrimary = false;
    const underAttack = eliteState.isUnderAttack();

    switch (settings.function) {
      case "SelectHighestThreat":
      case "DeployChaff":
        isPrimary = !underAttack;
        break;
      case "DeployHeatsink":
        isPrimary = !eliteState.status.overheating;
        break;
      case "DeployShieldCell":
        isPrimary = eliteState.status.shieldsUp;
        break;
    }

    const filePath = isPrimary ? settings.primaryImage : settings.secondaryImage;
    return loadImageDataUri(filePath)?.dataUri ?? null;
  }

  public override async onKeyDown(ev: KeyDownEvent<AlarmSettings>): Promise<void> {
    const fn = ev.payload.settings.function;
    switch (fn) {
      case "SelectHighestThreat":
        await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "SelectHighestThreat"));
        break;
      case "DeployChaff":
        await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "FireChaffLauncher"));
        break;
      case "DeployHeatsink":
        await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "DeployHeatSink"));
        break;
      case "DeployShieldCell":
        await sendKeypress(bindingsManager.getBinding(BindingType.Ship, "UseShieldCell"));
        break;
    }
    playWavSound(ev.payload.settings.clickSound);
  }
}
