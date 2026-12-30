import { EventEmitter } from "node:events";
import {
  createDefaultStatusData,
  type EliteStatusData,
  MoreStatusFlags,
  type RouteItem,
  StatusFlags,
  StatusGuiFocus
} from "./statusFlags.js";

export interface RawStatusJson {
  Flags?: number;
  Flags2?: number;
  Pips?: [number, number, number];
  FireGroup?: number;
  GuiFocus?: number;
}

export interface RawCargoJson {
  Vessel?: string;
  Inventory?: Array<{
    Name?: string;
    Count?: number;
  }>;
}

export interface RawNavRouteJson {
  Route?: RouteItem[];
}

export interface RawJournalEvent {
  event?: string;
  StarSystem?: string;
  Name?: string;
  RemainingJumpsInRoute?: number;
  StarClass?: string;
  Target?: string;
}

const UNDER_ATTACK_TIMEOUT_MS = 20_000;

export class EliteStateStore extends EventEmitter {
  public status: EliteStatusData = createDefaultStatusData();
  public underAttack = false;
  public lastUnderAttackAt = 0;
  public fsdTargetName = "";
  public remainingJumpsInRoute = 0;
  public starClass = "";
  public starSystem = "";
  public routeList: RouteItem[] = [];
  public limpetCount = 0;

  public isUnderAttack(): boolean {
    if (this.underAttack && Date.now() - this.lastUnderAttackAt > UNDER_ATTACK_TIMEOUT_MS) {
      this.underAttack = false;
    }
    return this.underAttack;
  }

  public isFsdDisabled(): boolean {
    const s = this.status;
    return (
      s.onFoot ||
      s.inSRV ||
      s.docked ||
      s.landed ||
      s.landingGearDown ||
      s.cargoScoopDeployed ||
      s.fsdMassLocked ||
      s.fsdCooldown ||
      s.hardpointsDeployed
    );
  }

  public isFiregroupDisabled(): boolean {
    const s = this.status;
    return s.onFoot || s.inSRV || s.docked || s.landed || s.landingGearDown || s.fsdJump;
  }

  public adjustPipsLocally(index: 0 | 1 | 2): void {
    if (this.status.pips[index] < 8) {
      for (let i = 0; i < 3; i++) {
        if (i !== index) {
          this.status.pips[i] = Math.max(0, this.status.pips[i] - 1);
        } else {
          this.status.pips[i] = Math.min(8, this.status.pips[i] + 2);
        }
      }
      this.emit("change");
    }
  }

  public setPipsLocally(sys: number, eng: number, wep: number): void {
    this.status.pips = [sys, eng, wep];
    this.emit("change");
  }

  public handleStatusJson(raw: RawStatusJson): void {
    const flags = (raw.Flags ?? 0) >>> 0;
    const flags2 = (raw.Flags2 ?? 0) >>> 0;
    const s = this.status;

    s.shieldsUp = (flags & StatusFlags.ShieldsUp) !== 0;
    s.flightAssistOff = (flags & StatusFlags.FlightAssistOff) !== 0;
    s.inWing = (flags & StatusFlags.InWing) !== 0;
    s.lightsOn = (flags & StatusFlags.LightsOn) !== 0;
    s.nightVision = (flags & StatusFlags.NightVision) !== 0;
    s.altitudeFromAverageRadius = (flags & StatusFlags.AltitudeFromAverageRadius) !== 0;
    s.lowFuel = (flags & StatusFlags.LowFuel) !== 0;
    s.overheating = (flags & StatusFlags.Overheating) !== 0;
    s.hasLatLong = (flags & StatusFlags.HasLatLong) !== 0;
    s.inMainShip = (flags & StatusFlags.InMainShip) !== 0;
    s.inFighter = (flags & StatusFlags.InFighter) !== 0;
    s.inSRV = (flags & StatusFlags.InSRV) !== 0;
    s.srvDriveAssist = (flags & StatusFlags.SrvDriveAssist) !== 0 && s.inSRV;
    s.srvUnderShip = (flags & StatusFlags.SrvUnderShip) !== 0 && s.inSRV;
    s.srvTurret = (flags & StatusFlags.SrvTurret) !== 0 && s.inSRV;
    s.srvHandbrake = (flags & StatusFlags.SrvHandbrake) !== 0 && s.inSRV;
    s.srvHighBeam = ((flags & (StatusFlags.SrvHighBeam >>> 0)) !== 0) && s.inSRV;

    s.docked = (flags & StatusFlags.Docked) !== 0;
    s.landed = (flags & StatusFlags.Landed) !== 0;
    s.landingGearDown = (flags & StatusFlags.LandingGearDown) !== 0;
    s.cargoScoopDeployed = (flags & StatusFlags.CargoScoopDeployed) !== 0;
    s.silentRunning = (flags & StatusFlags.SilentRunning) !== 0;
    s.scoopingFuel = (flags & StatusFlags.ScoopingFuel) !== 0;
    s.isInDanger = (flags & StatusFlags.IsInDanger) !== 0;
    s.beingInterdicted = (flags & StatusFlags.BeingInterdicted) !== 0;
    s.hudInAnalysisMode = (flags & StatusFlags.HudInAnalysisMode) !== 0;

    s.fsdMassLocked = (flags & StatusFlags.FsdMassLocked) !== 0;
    s.fsdCharging = (flags & StatusFlags.FsdCharging) !== 0;
    s.fsdCooldown = (flags & StatusFlags.FsdCooldown) !== 0;

    s.supercruise = (flags & StatusFlags.Supercruise) !== 0;
    s.fsdJump = (flags & StatusFlags.FsdJump) !== 0;
    s.hardpointsDeployed = (flags & StatusFlags.HardpointsDeployed) !== 0 && !s.supercruise && !s.fsdJump;

    s.firegroup = raw.FireGroup ?? 0;
    s.guiFocus = (raw.GuiFocus ?? 0) as StatusGuiFocus;

    if (Array.isArray(raw.Pips) && raw.Pips.length === 3) {
      s.pips = [raw.Pips[0] ?? 0, raw.Pips[1] ?? 0, raw.Pips[2] ?? 0];
    }

    s.onFoot = (flags2 & MoreStatusFlags.OnFoot) !== 0;
    s.inTaxi = (flags2 & MoreStatusFlags.InTaxi) !== 0;
    s.inMulticrew = (flags2 & MoreStatusFlags.InMulticrew) !== 0;
    s.onFootInStation = (flags2 & MoreStatusFlags.OnFootInStation) !== 0;
    s.onFootOnPlanet = (flags2 & MoreStatusFlags.OnFootOnPlanet) !== 0;
    s.aimDownSight = (flags2 & MoreStatusFlags.AimDownSight) !== 0;
    s.lowOxygen = (flags2 & MoreStatusFlags.LowOxygen) !== 0;
    s.lowHealth = (flags2 & MoreStatusFlags.LowHealth) !== 0;
    s.cold = (flags2 & MoreStatusFlags.Cold) !== 0;
    s.hot = (flags2 & MoreStatusFlags.Hot) !== 0;
    s.veryCold = (flags2 & MoreStatusFlags.VeryCold) !== 0;
    s.veryHot = (flags2 & MoreStatusFlags.VeryHot) !== 0;
    s.glideMode = (flags2 & MoreStatusFlags.GlideMode) !== 0;
    s.onFootInHangar = (flags2 & MoreStatusFlags.OnFootInHangar) !== 0;
    s.onFootSocialSpace = (flags2 & MoreStatusFlags.OnFootSocialSpace) !== 0;
    s.onFootExterior = (flags2 & MoreStatusFlags.OnFootExterior) !== 0;
    s.breathableAtmosphere = (flags2 & MoreStatusFlags.BreathableAtmosphere) !== 0;
    s.telepresenceMulticrew = (flags2 & MoreStatusFlags.TelepresenceMulticrew) !== 0;
    s.physicalMulticrew = (flags2 & MoreStatusFlags.PhysicalMulticrew) !== 0;
    s.fsdHyperdriveCharging = (flags2 & MoreStatusFlags.FsdHyperdriveCharging) !== 0;
    s.supercruiseOvercharge = (flags2 & MoreStatusFlags.SupercruiseOvercharge) !== 0;
    s.supercruiseAssist = (flags2 & MoreStatusFlags.SupercruiseAssist) !== 0;

    this.emit("status", s);
    this.emit("change");
  }

  public handleCargoJson(raw: RawCargoJson): void {
    if (Array.isArray(raw.Inventory) && raw.Vessel === "Ship") {
      this.limpetCount = raw.Inventory
        .filter((item) => item.Name?.toLowerCase().includes("drones"))
        .reduce((sum, item) => sum + (item.Count ?? 0), 0);
      this.emit("change");
    }
  }

  public handleNavRouteJson(raw: RawNavRouteJson): void {
    if (!Array.isArray(raw.Route) || raw.Route.length < 2) {
      this.routeList = [];
    } else {
      this.routeList = raw.Route.slice(1);
    }
    this.emit("change");
  }

  public handleJournalEvent(raw: RawJournalEvent): void {
    const evt = raw.event;
    if (!evt) {
      return;
    }

    switch (evt) {
      case "Location":
      case "ApproachBody":
      case "LeaveBody":
      case "Docked":
      case "FSDJump":
      case "CarrierJump":
      case "SupercruiseExit":
        if (raw.StarSystem) {
          this.starSystem = raw.StarSystem;
        }
        break;

      case "FSDTarget":
        this.fsdTargetName = raw.Name ?? "";
        this.remainingJumpsInRoute = raw.RemainingJumpsInRoute ?? 0;
        this.starClass = raw.StarClass ?? "";
        break;

      case "UnderAttack":
        if (raw.Target === "You") {
          this.underAttack = true;
          this.lastUnderAttackAt = Date.now();
        }
        break;

      case "Died":
        this.limpetCount = 0;
        break;

      case "NavRouteClear":
        this.routeList = [];
        this.remainingJumpsInRoute = 0;
        break;

      default:
        return;
    }

    this.emit("change");
  }
}

export const eliteState = new EliteStateStore();
