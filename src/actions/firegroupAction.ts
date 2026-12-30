import { action, type KeyDownEvent } from "@elgato/streamdeck";
import { eliteState } from "../elite/eliteData.js";
import { switchToFireGroup } from "../elite/eliteKeys.js";
import { loadImageDataUri } from "../native/imageRenderer.js";
import { playWavSound } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type FiregroupSettings = {
  firegroup?: string;
  primaryImage?: string;
  secondaryImage?: string;
  tertiaryImage?: string;
  clickSound?: string;
  errorSound?: string;
};

@action({ UUID: "com.goover.elite.firegroup" })
export class FiregroupAction extends BaseStatefulEliteAction<FiregroupSettings> {
  protected override renderImage(settings: FiregroupSettings): string | null {
    if (eliteState.isFiregroupDisabled()) {
      return loadImageDataUri(settings.tertiaryImage || settings.secondaryImage || settings.primaryImage)?.dataUri ?? null;
    }

    const targetGroup = Number.parseInt(settings.firegroup ?? "", 10);
    const isActive = !Number.isNaN(targetGroup) && targetGroup === eliteState.status.firegroup;
    const filePath = isActive ? settings.primaryImage : settings.secondaryImage;
    return loadImageDataUri(filePath)?.dataUri ?? null;
  }

  public override async onKeyDown(ev: KeyDownEvent<FiregroupSettings>): Promise<void> {
    const settings = ev.payload.settings;
    if (eliteState.isFiregroupDisabled()) {
      playWavSound(settings.errorSound);
      return;
    }

    const targetGroup = Number.parseInt(settings.firegroup ?? "", 10);
    if (!Number.isNaN(targetGroup)) {
      await switchToFireGroup(targetGroup);
    }
    playWavSound(settings.clickSound);
  }
}
