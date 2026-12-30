import { bindingsManager, BindingType } from "../elite/bindings.js";
import { eliteState } from "../elite/eliteData.js";
import { StatusGuiFocus } from "../elite/statusFlags.js";
import { sendKeyDown, sendKeypress, sendKeyUp, sleep } from "../native/windowsNative.js";

const GENERAL_ACTIONS = new Set<string>([
  "CamTranslateForward",
  "CamTranslateBackward",
  "CamTranslateLeft",
  "CamTranslateRight",
  "CamTranslateUp",
  "CamTranslateDown",
  "CamZoomIn",
  "CamZoomOut",
  "GalnetAudio_ClearQueue",
  "GalnetAudio_Play_Pause",
  "GalnetAudio_SkipBackward",
  "GalnetAudio_SkipForward",
  "CycleNextPanel",
  "CyclePreviousPanel",
  "CycleNextPage",
  "CyclePreviousPage",
  "UI_Up",
  "UI_Down",
  "UI_Left",
  "UI_Right",
  "UI_Select",
  "UI_Back",
  "UI_Toggle"
]);

const SRV_ACTIONS = new Set<string>([
  "RecallDismissShip",
  "BuggyToggleReverseThrottleInput",
  "DecreaseSpeedButtonMax",
  "IncreaseSpeedButtonMax",
  "SelectTarget_Buggy",
  "ToggleDriveAssist",
  "AutoBreakBuggyButton",
  "ToggleBuggyTurretButton",
  "HeadlightsBuggyButton"
]);

async function switchToFireGroup(targetGroup: number): Promise<void> {
  if (eliteState.isFiregroupDisabled()) {
    return;
  }
  const delta = targetGroup - eliteState.status.firegroup;
  const actionName = delta < 0 ? "CycleFireGroupPrevious" : "CycleFireGroupNext";
  const binding = bindingsManager.getBinding(BindingType.Ship, actionName);
  const steps = Math.abs(delta);
  for (let i = 0; i < steps; i++) {
    await sendKeypress(binding);
    await sleep(70);
  }
}

function resolveBindingForFunction(fn: string) {
  // Context-aware bindings that differ across Ship / SRV / OnFoot
  const { inSRV, onFoot } = eliteState.status;

  switch (fn) {
    case "FocusCommsPanel":
      if (inSRV) return bindingsManager.getBinding(BindingType.Srv, "FocusCommsPanel_Buggy");
      if (onFoot) return bindingsManager.getBinding(BindingType.OnFoot, "FocusCommsPanel_Humanoid");
      return bindingsManager.getBinding(BindingType.Ship, "FocusCommsPanel");

    case "QuickCommsPanel":
      if (inSRV) return bindingsManager.getBinding(BindingType.Srv, "QuickCommsPanel_Buggy");
      if (onFoot) return bindingsManager.getBinding(BindingType.OnFoot, "QuickCommsPanel_Humanoid");
      return bindingsManager.getBinding(BindingType.Ship, "QuickCommsPanel");

    case "FocusLeftPanel":
      return inSRV
        ? bindingsManager.getBinding(BindingType.Srv, "FocusLeftPanel_Buggy")
        : bindingsManager.getBinding(BindingType.Ship, "FocusLeftPanel");

    case "FocusRadarPanel":
      return inSRV
        ? bindingsManager.getBinding(BindingType.Srv, "FocusRadarPanel_Buggy")
        : bindingsManager.getBinding(BindingType.Ship, "FocusRadarPanel");

    case "FocusRightPanel":
      return inSRV
        ? bindingsManager.getBinding(BindingType.Srv, "FocusRightPanel_Buggy")
        : bindingsManager.getBinding(BindingType.Ship, "FocusRightPanel");

    case "GalaxyMap":
    case "GalaxyMapOpen":
      if (inSRV) return bindingsManager.getBinding(BindingType.Srv, "GalaxyMapOpen_Buggy");
      if (onFoot) return bindingsManager.getBinding(BindingType.OnFoot, "GalaxyMapOpen_Humanoid");
      return bindingsManager.getBinding(BindingType.Ship, "GalaxyMapOpen");

    case "SystemMap":
    case "SystemMapOpen":
      if (inSRV) return bindingsManager.getBinding(BindingType.Srv, "SystemMapOpen_Buggy");
      if (onFoot) return bindingsManager.getBinding(BindingType.OnFoot, "SystemMapOpen_Humanoid");
      return bindingsManager.getBinding(BindingType.Ship, "SystemMapOpen");

    case "ToggleCargoScoop":
      return inSRV
        ? bindingsManager.getBinding(BindingType.Srv, "ToggleCargoScoop_Buggy")
        : bindingsManager.getBinding(BindingType.Ship, "ToggleCargoScoop");

    case "ShipSpotLightToggle":
      if (inSRV) return bindingsManager.getBinding(BindingType.Srv, "HeadlightsBuggyButton");
      if (onFoot) return bindingsManager.getBinding(BindingType.OnFoot, "HumanoidToggleFlashlightButton");
      return bindingsManager.getBinding(BindingType.Ship, "ShipSpotLightToggle");

    case "NightVisionToggle":
      return onFoot
        ? bindingsManager.getBinding(BindingType.OnFoot, "HumanoidToggleNightVisionButton")
        : bindingsManager.getBinding(BindingType.Ship, "NightVisionToggle");

    case "EjectAllCargo":
      return inSRV
        ? bindingsManager.getBinding(BindingType.Srv, "EjectAllCargo_Buggy")
        : bindingsManager.getBinding(BindingType.Ship, "EjectAllCargo");

    case "HeadLookToggle":
      return inSRV
        ? bindingsManager.getBinding(BindingType.Srv, "HeadLookToggle_Buggy")
        : bindingsManager.getBinding(BindingType.Ship, "HeadLookToggle");
  }

  if (fn.startsWith("Humanoid") || fn.endsWith("_Humanoid")) {
    return bindingsManager.getBinding(BindingType.OnFoot, fn);
  }
  if (SRV_ACTIONS.has(fn) || fn.endsWith("_Buggy")) {
    return bindingsManager.getBinding(BindingType.Srv, fn);
  }
  if (GENERAL_ACTIONS.has(fn)) {
    return bindingsManager.getBinding(BindingType.General, fn) ?? bindingsManager.getBinding(BindingType.Ship, fn);
  }

  return bindingsManager.getBinding(BindingType.Ship, fn) ?? bindingsManager.getBinding(BindingType.General, fn);
}

/**
 * Executes a static/toggle/multi-action Elite function by name.
 */
export async function executeEliteFunction(fn: string | undefined): Promise<void> {
  if (!fn) return;

  // FireGroup-A .. FireGroup-H
  if (fn.startsWith("FireGroup-") && fn.length === 11) {
    const groupIdx = fn.charCodeAt(10) - 65;
    if (groupIdx >= 0 && groupIdx <= 7) {
      await switchToFireGroup(groupIdx);
    }
    return;
  }

  // State-aware toggle variants for Stream Deck Multi-Actions
  const s = eliteState.status;
  switch (fn) {
    case "PlayerHUDModeToggle-AM":
      if (!s.hudInAnalysisMode) await sendKeypress(resolveBindingForFunction("PlayerHUDModeToggle"));
      return;
    case "PlayerHUDModeToggle-CM":
      if (s.hudInAnalysisMode) await sendKeypress(resolveBindingForFunction("PlayerHUDModeToggle"));
      return;
    case "ToggleCargoScoop-ON":
      if (!s.cargoScoopDeployed) await sendKeypress(resolveBindingForFunction("ToggleCargoScoop"));
      return;
    case "ToggleCargoScoop-OFF":
      if (s.cargoScoopDeployed) await sendKeypress(resolveBindingForFunction("ToggleCargoScoop"));
      return;
    case "ToggleFlightAssist-ON":
      if (s.flightAssistOff) await sendKeypress(resolveBindingForFunction("ToggleFlightAssist"));
      return;
    case "ToggleFlightAssist-OFF":
      if (!s.flightAssistOff) await sendKeypress(resolveBindingForFunction("ToggleFlightAssist"));
      return;
    case "DeployHardpointToggle-ON":
      if (!s.hardpointsDeployed) await sendKeypress(resolveBindingForFunction("DeployHardpointToggle"));
      return;
    case "DeployHardpointToggle-OFF":
      if (s.hardpointsDeployed) await sendKeypress(resolveBindingForFunction("DeployHardpointToggle"));
      return;
    case "LandingGearToggle-ON":
      if (!s.landingGearDown) await sendKeypress(resolveBindingForFunction("LandingGearToggle"));
      return;
    case "LandingGearToggle-OFF":
      if (s.landingGearDown) await sendKeypress(resolveBindingForFunction("LandingGearToggle"));
      return;
    case "ShipSpotLightToggle-ON":
      if (!s.lightsOn && !s.srvHighBeam) await sendKeypress(resolveBindingForFunction("ShipSpotLightToggle"));
      return;
    case "ShipSpotLightToggle-OFF":
      if (s.lightsOn || s.srvHighBeam) await sendKeypress(resolveBindingForFunction("ShipSpotLightToggle"));
      return;
    case "NightVisionToggle-ON":
      if (!s.nightVision) await sendKeypress(resolveBindingForFunction("NightVisionToggle"));
      return;
    case "NightVisionToggle-OFF":
      if (s.nightVision) await sendKeypress(resolveBindingForFunction("NightVisionToggle"));
      return;
    case "ToggleButtonUpInput-ON":
      if (!s.silentRunning) await sendKeypress(resolveBindingForFunction("ToggleButtonUpInput"));
      return;
    case "ToggleButtonUpInput-OFF":
      if (s.silentRunning) await sendKeypress(resolveBindingForFunction("ToggleButtonUpInput"));
      return;
    case "FocusCommsPanel-ON":
      if (s.guiFocus !== StatusGuiFocus.CommsPanel) await sendKeypress(resolveBindingForFunction("FocusCommsPanel"));
      return;
    case "FocusLeftPanel-ON":
      if (s.guiFocus !== StatusGuiFocus.ExternalPanel) await sendKeypress(resolveBindingForFunction("FocusLeftPanel"));
      return;
    case "FocusRadarPanel-ON":
      if (s.guiFocus !== StatusGuiFocus.RolePanel) await sendKeypress(resolveBindingForFunction("FocusRadarPanel"));
      return;
    case "FocusRightPanel-ON":
      if (s.guiFocus !== StatusGuiFocus.InternalPanel) await sendKeypress(resolveBindingForFunction("FocusRightPanel"));
      return;
    case "GalaxyMapOpen-ON":
      if (s.guiFocus !== StatusGuiFocus.GalaxyMap) await sendKeypress(resolveBindingForFunction("GalaxyMapOpen"));
      return;
    case "SystemMapOpen-ON":
      if (s.guiFocus !== StatusGuiFocus.SystemMap && s.guiFocus !== StatusGuiFocus.Orrery) {
        await sendKeypress(resolveBindingForFunction("SystemMapOpen"));
      }
      return;
  }

  await sendKeypress(resolveBindingForFunction(fn));
}

export async function executeEliteFunctionDown(fn: string | undefined): Promise<void> {
  if (!fn) return;
  await sendKeyDown(resolveBindingForFunction(fn));
}

export async function executeEliteFunctionUp(fn: string | undefined): Promise<void> {
  if (!fn) return;
  await sendKeyUp(resolveBindingForFunction(fn));
}

export { switchToFireGroup };
