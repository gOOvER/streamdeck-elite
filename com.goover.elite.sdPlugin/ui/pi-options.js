// Shared Elite Dangerous option groups for Static, Dial, and FireGroupDial Property Inspectors
window.ELITE_OPTION_GROUPS = {
  combat: {
    label: "Combat",
    options: [
      ["ChargeECM", "ECM"],
      ["TriggerFieldNeutraliser", "Field Neutraliser"],
      ["CycleFireGroupNext", "Next Fire Group"],
      ["CycleFireGroupPrevious", "Prev Fire Group"],
      ["CycleNextHostileTarget", "Next Hostile"],
      ["CyclePreviousHostileTarget", "Prev Hostile"],
      ["CycleNextSubsystem", "Next Subsystem"],
      ["CyclePreviousSubsystem", "Prev Subsystem"],
      ["CycleNextTarget", "Next Contact"],
      ["CyclePreviousTarget", "Prev Contact"],
      ["SelectTarget", "Target Ahead"]
    ]
  },
  fighter: {
    label: "Fighter",
    options: [
      ["OpenOrders", "Crew Orders"],
      ["OrderAggressiveBehaviour", "Be Aggressive"],
      ["OrderDefensiveBehaviour", "Be Defensive"],
      ["OrderFocusTarget", "Attack My Target"],
      ["OrderFollow", "Follow"],
      ["OrderHoldFire", "Hold Fire"],
      ["OrderHoldPosition", "Hold Position"],
      ["OrderRequestDock", "Dock SLF"]
    ]
  },
  misc: {
    label: "Misc",
    options: [
      ["FriendsMenu", "Friends"],
      ["GalnetAudio_ClearQueue", "Clear Audio Queue"],
      ["GalnetAudio_Play_Pause", "Play/Pause Audio"],
      ["GalnetAudio_SkipBackward", "Prev Audio Track"],
      ["GalnetAudio_SkipForward", "Next Audio Track"],
      ["MicrophoneMute", "Microphone"],
      ["OpenCodexGoToDiscovery", "Codex"],
      ["Pause", "Main Menu"],
      ["HMDReset", "Reset HMD"],
      ["OculusReset", "Reset Oculus"],
      ["RadarDecreaseRange", "Dec Sensor Range"],
      ["RadarIncreaseRange", "Inc Sensor Range"]
    ]
  },
  navigation: {
    label: "Navigation",
    options: [
      ["SetSpeed100", "100% Throttle"],
      ["SetSpeed75", "75% Throttle"],
      ["SetSpeed50", "50% Throttle"],
      ["SetSpeed25", "25% Throttle"],
      ["SetSpeedMinus100", "100% Reverse"],
      ["SetSpeedMinus75", "75% Reverse"],
      ["SetSpeedMinus50", "50% Reverse"],
      ["SetSpeedMinus25", "25% Reverse"],
      ["SetSpeedZero", "All Stop"],
      ["TargetNextRouteSystem", "Next Jump Dest"],
      ["ToggleReverseThrottleInput", "Reverse"],
      ["UseAlternateFlightValuesToggle", "Alternate Controls"],
      ["UseBoostJuice", "Boost"],
      ["DisableRotationCorrectToggle", "Rotational Correction"]
    ]
  },
  ship: {
    label: "Ship",
    options: [
      ["FocusCommsPanel", "Comms Panel"],
      ["FocusLeftPanel", "Nav Panel"],
      ["FocusRadarPanel", "Role Panel"],
      ["FocusRightPanel", "Systems Panel"],
      ["QuickCommsPanel", "Quick Comms"],
      ["EjectAllCargo", "Eject All Cargo"],
      ["HeadLookToggle", "Toggle Headlook"],
      ["MouseReset", "Reset Mouse"],
      ["OrbitLinesToggle", "Orbit Lines"],
      ["SelectTargetsTarget", "Wingman's Target"],
      ["WingNavLock", "Wingman Navlock"],
      ["TargetWingman0", "Wingman 1"],
      ["TargetWingman1", "Wingman 2"],
      ["TargetWingman2", "Wingman 3"],
      ["EngineColourToggle", "Engine Colour"],
      ["WeaponColourToggle", "Weapon Colour"]
    ]
  },
  srv: {
    label: "SRV",
    options: [
      ["RecallDismissShip", "Recall/Dismiss Ship"],
      ["BuggyToggleReverseThrottleInput", "Reverse"],
      ["DecreaseSpeedButtonMax", "Zero Speed"],
      ["IncreaseSpeedButtonMax", "Maximum Speed"],
      ["SelectTarget_Buggy", "Target Ahead"]
    ]
  },
  hyperspace: {
    label: "Hyperspace",
    options: [
      ["Supercruise", "Supercruise"],
      ["Hyperspace", "Hyperspace Jump"]
    ]
  },
  onFoot: {
    label: "On Foot",
    options: [
      ["HumanoidPrimaryInteractButton", "Primary Interact"],
      ["HumanoidSecondaryInteractButton", "Secondary Interact"],
      ["HumanoidSelectPrimaryWeaponButton", "Select Primary Weapon"],
      ["HumanoidSelectSecondaryWeaponButton", "Select Secondary Weapon"],
      ["HumanoidHideWeaponButton", "Holster Weapon"],
      ["HumanoidSwitchWeapon", "Switch Weapon"],
      ["HumanoidSelectUtilityWeaponButton", "Select Tool"],
      ["HumanoidSelectNextWeaponButton", "Next Weapon"],
      ["HumanoidSelectPreviousWeaponButton", "Previous Weapon"],
      ["HumanoidReloadButton", "Reload"],
      ["HumanoidSelectNextGrenadeTypeButton", "Next Grenade Type"],
      ["HumanoidSelectPreviousGrenadeTypeButton", "Previous Grenade Type"],
      ["HumanoidThrowGrenadeButton", "Throw Grenade"],
      ["HumanoidMeleeButton", "Melee"],
      ["HumanoidSwitchToRechargeTool", "Energy Link"],
      ["HumanoidSwitchToCompAnalyser", "Profile Analyser"],
      ["HumanoidToggleToolModeButton", "Tool Mode"],
      ["HumanoidToggleNightVisionButton", "Night Vision"],
      ["HumanoidSwitchToSuitTool", "Suit Specific Tool"],
      ["HumanoidToggleFlashlightButton", "Flashlight"],
      ["GalaxyMapOpen_Humanoid", "Galaxy Map"],
      ["SystemMapOpen_Humanoid", "System Map"],
      ["FocusCommsPanel_Humanoid", "Comms Panel"],
      ["QuickCommsPanel_Humanoid", "Quick Comms"],
      ["HumanoidConflictContextualUIButton", "Conflict Zone Battle Stats"],
      ["HumanoidToggleShieldsButton", "Shields"],
      ["HumanoidToggleMissionHelpPanelButton", "Help"],
      ["HumanoidClearAuthorityLevel", "Clear Stolen Profile"],
      ["HumanoidHealthPack", "Use Medkit"],
      ["HumanoidBattery", "Use Energy Cells"],
      ["HumanoidSelectFragGrenade", "Select Frag Grenade"],
      ["HumanoidSelectEMPGrenade", "Select EMP Grenade"],
      ["HumanoidSelectShieldGrenade", "Select Shield Grenade"],
      ["HumanoidEmoteSlot1", "Point"],
      ["HumanoidEmoteSlot2", "Wave"],
      ["HumanoidEmoteSlot3", "Agree"],
      ["HumanoidEmoteSlot4", "Disagree"],
      ["HumanoidEmoteSlot5", "Go"],
      ["HumanoidEmoteSlot6", "Stop"],
      ["HumanoidEmoteSlot7", "Applaud"],
      ["HumanoidEmoteSlot8", "Salute"]
    ]
  },
  scanners: {
    label: "Scanners",
    options: [
      ["ExplorationSAAChangeScannedAreaViewToggle", "Toggle Planet Front/Back"],
      ["ExplorationSAANextGenus", "DSS Next Genus"],
      ["ExplorationSAAPreviousGenus", "DSS Previous Genus"],
      ["ExplorationFSSTarget", "Target FSS"]
    ]
  },
  toggles: {
    label: "Toggles",
    options: [
      ["PlayerHUDModeToggle", "HUD Mode"],
      ["PlayerHUDModeToggle-AM", "Analysis Mode"],
      ["PlayerHUDModeToggle-CM", "Combat Mode"],
      ["ToggleCargoScoop", "Cargo Scoop"],
      ["ToggleCargoScoop-ON", "Cargo Scoop On"],
      ["ToggleCargoScoop-OFF", "Cargo Scoop Off"],
      ["ToggleFlightAssist", "Flight Assist"],
      ["ToggleFlightAssist-ON", "Flight Assist On"],
      ["ToggleFlightAssist-OFF", "Flight Assist Off"],
      ["DeployHardpointToggle", "Hardpoints"],
      ["DeployHardpointToggle-ON", "Deploy Hardpoints"],
      ["DeployHardpointToggle-OFF", "Retract Hardpoints"],
      ["LandingGearToggle", "Landing Gear"],
      ["LandingGearToggle-ON", "Deploy Landing Gear"],
      ["LandingGearToggle-OFF", "Retract Landing Gear"],
      ["ShipSpotLightToggle", "Lights"],
      ["ShipSpotLightToggle-ON", "Lights On"],
      ["ShipSpotLightToggle-OFF", "Lights Off"],
      ["NightVisionToggle", "Night Vision"],
      ["NightVisionToggle-ON", "Night Vision On"],
      ["NightVisionToggle-OFF", "Night Vision Off"],
      ["ToggleButtonUpInput", "Silent Running"],
      ["ToggleButtonUpInput-ON", "Silent Running On"],
      ["ToggleButtonUpInput-OFF", "Silent Running Off"],
      ["FocusCommsPanel-ON", "Comms Panel On"],
      ["FocusLeftPanel-ON", "External Panel On"],
      ["FocusRadarPanel-ON", "Role Panel On"],
      ["FocusRightPanel-ON", "Internal Panel On"],
      ["GalaxyMapOpen-ON", "Galaxy Map On"],
      ["SystemMapOpen-ON", "System Map On"]
    ]
  },
  fireGroups: {
    label: "Fire Groups",
    options: [
      ["FireGroup-A", "Fire Group A"],
      ["FireGroup-B", "Fire Group B"],
      ["FireGroup-C", "Fire Group C"],
      ["FireGroup-D", "Fire Group D"],
      ["FireGroup-E", "Fire Group E"],
      ["FireGroup-F", "Fire Group F"],
      ["FireGroup-G", "Fire Group G"],
      ["FireGroup-H", "Fire Group H"]
    ]
  }
};

window.populateEliteSelect = function (selectId, groupKeys) {
  const select = document.getElementById(selectId);
  if (!select) return;
  for (const key of groupKeys) {
    const grp = window.ELITE_OPTION_GROUPS[key];
    if (!grp) continue;
    const optgroup = document.createElement("optgroup");
    optgroup.label = grp.label;
    for (const [value, text] of grp.options) {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = text;
      optgroup.appendChild(opt);
    }
    select.appendChild(optgroup);
  }
};
