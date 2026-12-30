import { action, type KeyDownEvent, type KeyUpEvent } from "@elgato/streamdeck";
import { bindingsManager, BindingType } from "../elite/bindings.js";
import { eliteState } from "../elite/eliteData.js";
import { loadImageDataUri, renderPowerButtonImage } from "../native/imageRenderer.js";
import { sendKeypress } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type PowerSettings = {
  function?: string;
  primaryImage?: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  primaryPipColor?: string;
  secondaryPipColor?: string;
  secondaryHalfPipColor?: string;
  secondaryNoPipColor?: string;
  tertiaryPipColor?: string;
  tertiaryHalfPipColor?: string;
  tertiaryNoPipColor?: string;
};

@action({ UUID: "com.goover.elite.power" })
export class PowerAction extends BaseStatefulEliteAction<PowerSettings> {
  private readonly longPressTimers = new Map<string, NodeJS.Timeout>();

  constructor() {
    super();
    setInterval(() => {
      if (eliteState.underAttack && !eliteState.isUnderAttack()) {
        void this.refreshAll();
      }
    }, 1000);
  }

  protected override renderImage(settings: PowerSettings): string | null {
    const fn = settings.function ?? "";
    const pips =
      fn === "SYS"
        ? eliteState.status.pips[0]
        : fn === "ENG"
          ? eliteState.status.pips[1]
          : fn === "WEP"
            ? eliteState.status.pips[2]
            : 0;

    const isAlarm = fn === "SYS" && pips < 8 && eliteState.isUnderAttack();
    const isMax = pips === 8;

    const imagePath = isAlarm
      ? settings.tertiaryImage || settings.primaryImage || settings.secondaryImage
      : isMax
        ? settings.primaryImage || settings.secondaryImage
        : settings.secondaryImage || settings.primaryImage;

    if (!imagePath) {
      return null;
    }

    if (fn === "RST") {
      return loadImageDataUri(imagePath)?.dataUri ?? null;
    }

    return renderPowerButtonImage(imagePath, {
      pips,
      pipColor: isAlarm ? settings.tertiaryPipColor : isMax ? settings.primaryPipColor : settings.secondaryPipColor,
      halfPipColor: isAlarm ? settings.tertiaryHalfPipColor : settings.secondaryHalfPipColor,
      noPipColor: isAlarm ? settings.tertiaryNoPipColor : settings.secondaryNoPipColor
    });
  }

  private getPowerBinding(fn: string) {
    const inSrv = eliteState.status.inSRV;
    switch (fn) {
      case "SYS":
        return inSrv
          ? bindingsManager.getBinding(BindingType.Srv, "IncreaseSystemsPower_Buggy")
          : bindingsManager.getBinding(BindingType.Ship, "IncreaseSystemsPower");
      case "ENG":
        return inSrv
          ? bindingsManager.getBinding(BindingType.Srv, "IncreaseEnginesPower_Buggy")
          : bindingsManager.getBinding(BindingType.Ship, "IncreaseEnginesPower");
      case "WEP":
        return inSrv
          ? bindingsManager.getBinding(BindingType.Srv, "IncreaseWeaponsPower_Buggy")
          : bindingsManager.getBinding(BindingType.Ship, "IncreaseWeaponsPower");
      case "RST":
        return inSrv
          ? bindingsManager.getBinding(BindingType.Srv, "ResetPowerDistribution_Buggy")
          : bindingsManager.getBinding(BindingType.Ship, "ResetPowerDistribution");
      default:
        return undefined;
    }
  }

  public override async onKeyDown(ev: KeyDownEvent<PowerSettings>): Promise<void> {
    const fn = ev.payload.settings.function ?? "";
    const binding = this.getPowerBinding(fn);
    await sendKeypress(binding, 1);

    if (fn === "SYS") eliteState.adjustPipsLocally(0);
    else if (fn === "ENG") eliteState.adjustPipsLocally(1);
    else if (fn === "WEP") eliteState.adjustPipsLocally(2);
    else if (fn === "RST") eliteState.setPipsLocally(4, 4, 4);

    if (fn === "SYS" || fn === "ENG" || fn === "WEP") {
      const existing = this.longPressTimers.get(ev.action.id);
      if (existing) clearTimeout(existing);

      const timer = setTimeout(() => {
        this.longPressTimers.delete(ev.action.id);
        void sendKeypress(this.getPowerBinding(fn), 4);
        if (fn === "SYS") eliteState.status.pips[0] = 8;
        else if (fn === "ENG") eliteState.status.pips[1] = 8;
        else if (fn === "WEP") eliteState.status.pips[2] = 8;
        eliteState.emit("change");
      }, 500);
      this.longPressTimers.set(ev.action.id, timer);
    }
  }

  public override onKeyUp(ev: KeyUpEvent<PowerSettings>): void {
    const timer = this.longPressTimers.get(ev.action.id);
    if (timer) {
      clearTimeout(timer);
      this.longPressTimers.delete(ev.action.id);
    }
  }
}
