import { action, type KeyDownEvent } from "@elgato/streamdeck";
import { eliteState } from "../elite/eliteData.js";
import { executeEliteFunction } from "../elite/eliteKeys.js";
import { StatusGuiFocus } from "../elite/statusFlags.js";
import { loadImageDataUri } from "../native/imageRenderer.js";
import { playWavSound } from "../native/windowsNative.js";
import { BaseStatefulEliteAction } from "./baseEliteAction.js";

export type ToggleSettings = {
  function?: string;
  primaryImage?: string;
  secondaryImage?: string;
  clickSound?: string;
};

@action({ UUID: "com.goover.elite.toggle" })
export class ToggleAction extends BaseStatefulEliteAction<ToggleSettings> {
  protected override renderImage(settings: ToggleSettings): string | null {
    const s = eliteState.status;
    let isPrimary = false;

    switch (settings.function) {
      case "FocusCommsPanel":
        isPrimary = s.guiFocus === StatusGuiFocus.CommsPanel;
        break;
      case "FocusRadarPanel":
        isPrimary = s.guiFocus === StatusGuiFocus.RolePanel;
        break;
      case "FocusRightPanel":
        isPrimary = s.guiFocus === StatusGuiFocus.InternalPanel;
        break;
      case "FocusLeftPanel":
        isPrimary = s.guiFocus === StatusGuiFocus.ExternalPanel;
        break;
      case "GalaxyMap":
        isPrimary = s.guiFocus === StatusGuiFocus.GalaxyMap;
        break;
      case "SystemMap":
        isPrimary = s.guiFocus === StatusGuiFocus.SystemMap || s.guiFocus === StatusGuiFocus.Orrery;
        break;
      case "ToggleCargoScoop":
        isPrimary = s.cargoScoopDeployed;
        break;
      case "LandingGearToggle":
        isPrimary = s.landingGearDown;
        break;
      case "ToggleFlightAssist":
        isPrimary = !s.flightAssistOff;
        break;
      case "ShipSpotLightToggle":
        isPrimary = s.lightsOn || s.srvHighBeam;
        break;
      case "NightVisionToggle":
        isPrimary = s.nightVision;
        break;
      case "PlayerHUDModeToggle":
        isPrimary = s.hudInAnalysisMode;
        break;
      case "DeployHardpointToggle":
        isPrimary = s.hardpointsDeployed;
        break;
      case "Supercruise":
        isPrimary = s.supercruise;
        break;
      case "UseBoostJuice":
        isPrimary = s.supercruiseOvercharge;
        break;
      case "ToggleButtonUpInput":
        isPrimary = s.silentRunning;
        break;
      case "ToggleBuggyTurretButton":
        isPrimary = s.srvTurret;
        break;
      case "ToggleDriveAssist":
        isPrimary = s.srvDriveAssist;
        break;
      case "AutoBreakBuggyButton":
        isPrimary = s.srvHandbrake;
        break;
    }

    const filePath = isPrimary ? settings.primaryImage : settings.secondaryImage;
    return loadImageDataUri(filePath)?.dataUri ?? null;
  }

  public override async onKeyDown(ev: KeyDownEvent<ToggleSettings>): Promise<void> {
    await executeEliteFunction(ev.payload.settings.function);
    playWavSound(ev.payload.settings.clickSound);
  }
}
