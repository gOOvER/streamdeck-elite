/**
 * Elite Dangerous Status.json primary flags (bitmask).
 * Reference: Elite Dangerous Player Journal Manual.
 */
export const StatusFlags = {
  None: 0,
  Docked: 1 << 0,
  Landed: 1 << 1,
  LandingGearDown: 1 << 2,
  ShieldsUp: 1 << 3,
  Supercruise: 1 << 4,
  FlightAssistOff: 1 << 5,
  HardpointsDeployed: 1 << 6,
  InWing: 1 << 7,
  LightsOn: 1 << 8,
  CargoScoopDeployed: 1 << 9,
  SilentRunning: 1 << 10,
  ScoopingFuel: 1 << 11,
  SrvHandbrake: 1 << 12,
  SrvTurret: 1 << 13,
  SrvUnderShip: 1 << 14,
  SrvDriveAssist: 1 << 15,
  FsdMassLocked: 1 << 16,
  FsdCharging: 1 << 17,
  FsdCooldown: 1 << 18,
  LowFuel: 1 << 19,
  Overheating: 1 << 20,
  HasLatLong: 1 << 21,
  IsInDanger: 1 << 22,
  BeingInterdicted: 1 << 23,
  InMainShip: 1 << 24,
  InFighter: 1 << 25,
  InSRV: 1 << 26,
  HudInAnalysisMode: 1 << 27,
  NightVision: 1 << 28,
  AltitudeFromAverageRadius: 1 << 29,
  FsdJump: 1 << 30,
  SrvHighBeam: 1 << 31
} as const;

/**
 * Elite Dangerous Odyssey Status.json secondary flags (`Flags2` bitmask).
 */
export const MoreStatusFlags = {
  None: 0,
  OnFoot: 1 << 0,
  InTaxi: 1 << 1,
  InMulticrew: 1 << 2,
  OnFootInStation: 1 << 3,
  OnFootOnPlanet: 1 << 4,
  AimDownSight: 1 << 5,
  LowOxygen: 1 << 6,
  LowHealth: 1 << 7,
  Cold: 1 << 8,
  Hot: 1 << 9,
  VeryCold: 1 << 10,
  VeryHot: 1 << 11,
  GlideMode: 1 << 12,
  OnFootInHangar: 1 << 13,
  OnFootSocialSpace: 1 << 14,
  OnFootExterior: 1 << 15,
  BreathableAtmosphere: 1 << 16,
  TelepresenceMulticrew: 1 << 17,
  PhysicalMulticrew: 1 << 18,
  FsdHyperdriveCharging: 1 << 19,
  SupercruiseOvercharge: 1 << 20,
  SupercruiseAssist: 1 << 21
} as const;

export enum StatusGuiFocus {
  NoFocus = 0,
  InternalPanel = 1,
  ExternalPanel = 2,
  CommsPanel = 3,
  RolePanel = 4,
  StationServices = 5,
  GalaxyMap = 6,
  SystemMap = 7,
  Orrery = 8,
  FSSMode = 9,
  SAAMode = 10,
  Codex = 11
}

export interface RouteItem {
  StarSystem: string;
  SystemAddress?: number;
  StarPos?: number[];
  StarClass?: string;
}

export interface EliteStatusData {
  docked: boolean;
  landed: boolean;
  landingGearDown: boolean;
  shieldsUp: boolean;
  supercruise: boolean;
  flightAssistOff: boolean;
  hardpointsDeployed: boolean;
  inWing: boolean;
  lightsOn: boolean;
  cargoScoopDeployed: boolean;
  silentRunning: boolean;
  scoopingFuel: boolean;
  srvHandbrake: boolean;
  srvTurret: boolean;
  srvUnderShip: boolean;
  srvDriveAssist: boolean;
  fsdMassLocked: boolean;
  fsdCharging: boolean;
  fsdCooldown: boolean;
  lowFuel: boolean;
  overheating: boolean;
  hasLatLong: boolean;
  isInDanger: boolean;
  beingInterdicted: boolean;
  inMainShip: boolean;
  inFighter: boolean;
  inSRV: boolean;
  hudInAnalysisMode: boolean;
  nightVision: boolean;
  altitudeFromAverageRadius: boolean;
  fsdJump: boolean;
  srvHighBeam: boolean;
  firegroup: number;
  guiFocus: StatusGuiFocus;
  pips: [number, number, number];
  onFoot: boolean;
  inTaxi: boolean;
  inMulticrew: boolean;
  onFootInStation: boolean;
  onFootOnPlanet: boolean;
  aimDownSight: boolean;
  lowOxygen: boolean;
  lowHealth: boolean;
  cold: boolean;
  hot: boolean;
  veryCold: boolean;
  veryHot: boolean;
  glideMode: boolean;
  onFootInHangar: boolean;
  onFootSocialSpace: boolean;
  onFootExterior: boolean;
  breathableAtmosphere: boolean;
  telepresenceMulticrew: boolean;
  physicalMulticrew: boolean;
  fsdHyperdriveCharging: boolean;
  supercruiseOvercharge: boolean;
  supercruiseAssist: boolean;
}

export function createDefaultStatusData(): EliteStatusData {
  return {
    docked: false,
    landed: false,
    landingGearDown: false,
    shieldsUp: false,
    supercruise: false,
    flightAssistOff: false,
    hardpointsDeployed: false,
    inWing: false,
    lightsOn: false,
    cargoScoopDeployed: false,
    silentRunning: false,
    scoopingFuel: false,
    srvHandbrake: false,
    srvTurret: false,
    srvUnderShip: false,
    srvDriveAssist: false,
    fsdMassLocked: false,
    fsdCharging: false,
    fsdCooldown: false,
    lowFuel: false,
    overheating: false,
    hasLatLong: false,
    isInDanger: false,
    beingInterdicted: false,
    inMainShip: false,
    inFighter: false,
    inSRV: false,
    hudInAnalysisMode: false,
    nightVision: false,
    altitudeFromAverageRadius: false,
    fsdJump: false,
    srvHighBeam: false,
    firegroup: 0,
    guiFocus: StatusGuiFocus.NoFocus,
    pips: [4, 4, 4],
    onFoot: false,
    inTaxi: false,
    inMulticrew: false,
    onFootInStation: false,
    onFootOnPlanet: false,
    aimDownSight: false,
    lowOxygen: false,
    lowHealth: false,
    cold: false,
    hot: false,
    veryCold: false,
    veryHot: false,
    glideMode: false,
    onFootInHangar: false,
    onFootSocialSpace: false,
    onFootExterior: false,
    breathableAtmosphere: false,
    telepresenceMulticrew: false,
    physicalMulticrew: false,
    fsdHyperdriveCharging: false,
    supercruiseOvercharge: false,
    supercruiseAssist: false
  };
}
