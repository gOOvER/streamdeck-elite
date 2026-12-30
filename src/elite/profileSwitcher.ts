import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import streamDeck from "@elgato/streamdeck";
import { eliteState } from "./eliteData.js";
import { StatusGuiFocus } from "./statusFlags.js";

interface ManifestProfile {
  Name: string;
  DeviceType: number;
  ReadOnly?: boolean;
  DontAutoSwitchWhenInstalled?: boolean;
}

interface ParsedProfile extends ManifestProfile {
  conditions: Array<() => boolean>;
  isMain: boolean;
  deviceIdFilter?: string;
}

const CONDITION_MATCHERS: Array<[string, () => boolean]> = [
  ["invinternalpanel", () => eliteState.status.guiFocus !== StatusGuiFocus.InternalPanel],
  ["internalpanel", () => eliteState.status.guiFocus === StatusGuiFocus.InternalPanel],
  ["invexternalpanel", () => eliteState.status.guiFocus !== StatusGuiFocus.ExternalPanel],
  ["externalpanel", () => eliteState.status.guiFocus === StatusGuiFocus.ExternalPanel],
  ["invcommspanel", () => eliteState.status.guiFocus !== StatusGuiFocus.CommsPanel],
  ["commspanel", () => eliteState.status.guiFocus === StatusGuiFocus.CommsPanel],
  ["invrolepanel", () => eliteState.status.guiFocus !== StatusGuiFocus.RolePanel],
  ["rolepanel", () => eliteState.status.guiFocus === StatusGuiFocus.RolePanel],
  ["invgalaxymap", () => eliteState.status.guiFocus !== StatusGuiFocus.GalaxyMap],
  ["galaxymap", () => eliteState.status.guiFocus === StatusGuiFocus.GalaxyMap],
  ["invsystemmap", () => eliteState.status.guiFocus !== StatusGuiFocus.SystemMap],
  ["systemmap", () => eliteState.status.guiFocus === StatusGuiFocus.SystemMap],
  ["invorrery", () => eliteState.status.guiFocus !== StatusGuiFocus.Orrery],
  ["orrery", () => eliteState.status.guiFocus === StatusGuiFocus.Orrery],
  ["invfssmode", () => eliteState.status.guiFocus !== StatusGuiFocus.FSSMode],
  ["fssmode", () => eliteState.status.guiFocus === StatusGuiFocus.FSSMode],
  ["invsaamode", () => eliteState.status.guiFocus !== StatusGuiFocus.SAAMode],
  ["saamode", () => eliteState.status.guiFocus === StatusGuiFocus.SAAMode],
  ["invinfighter", () => !eliteState.status.inFighter],
  ["infighter", () => eliteState.status.inFighter],
  ["invsrvturret", () => !eliteState.status.srvTurret],
  ["srvturret", () => eliteState.status.srvTurret],
  ["invinsrv", () => !eliteState.status.inSRV],
  ["insrv", () => eliteState.status.inSRV],
  ["invonfoot", () => !eliteState.status.onFoot],
  ["onfoot", () => eliteState.status.onFoot],
  ["invanalysismode", () => !eliteState.status.hudInAnalysisMode],
  ["analysismode", () => eliteState.status.hudInAnalysisMode],
  ["invcargoscoop", () => !eliteState.status.cargoScoopDeployed],
  ["cargoscoop", () => eliteState.status.cargoScoopDeployed],
  ["invhardpoints", () => !eliteState.status.hardpointsDeployed],
  ["hardpoints", () => eliteState.status.hardpointsDeployed],
  ["invbeinginterdicted", () => !eliteState.status.beingInterdicted],
  ["beinginterdicted", () => eliteState.status.beingInterdicted],
  ["invinmainship", () => !eliteState.status.inMainShip],
  ["inmainship", () => eliteState.status.inMainShip],
  ["invlanded", () => !eliteState.status.landed],
  ["landed", () => eliteState.status.landed],
  ["invsupercruise", () => !eliteState.status.supercruise],
  ["supercruise", () => eliteState.status.supercruise],
  ["invdocked", () => !eliteState.status.docked],
  ["docked", () => eliteState.status.docked],
  ["invlandinggeardown", () => !eliteState.status.landingGearDown],
  ["landinggeardown", () => eliteState.status.landingGearDown],
  ["invshieldsup", () => !eliteState.status.shieldsUp],
  ["shieldsup", () => eliteState.status.shieldsUp],
  ["invflightassistoff", () => !eliteState.status.flightAssistOff],
  ["flightassistoff", () => eliteState.status.flightAssistOff],
  ["invinwing", () => !eliteState.status.inWing],
  ["inwing", () => eliteState.status.inWing],
  ["invlightson", () => !eliteState.status.lightsOn],
  ["lightson", () => eliteState.status.lightsOn],
  ["invsilentrunning", () => !eliteState.status.silentRunning],
  ["silentrunning", () => eliteState.status.silentRunning],
  ["invscoopingfuel", () => !eliteState.status.scoopingFuel],
  ["scoopingfuel", () => eliteState.status.scoopingFuel],
  ["invsrvhandbrake", () => !eliteState.status.srvHandbrake],
  ["srvhandbrake", () => eliteState.status.srvHandbrake],
  ["invsrvundership", () => !eliteState.status.srvUnderShip],
  ["srvundership", () => eliteState.status.srvUnderShip],
  ["invsrvdriveassist", () => !eliteState.status.srvDriveAssist],
  ["srvdriveassist", () => eliteState.status.srvDriveAssist],
  ["invfsdmasslocked", () => !eliteState.status.fsdMassLocked],
  ["fsdmasslocked", () => eliteState.status.fsdMassLocked],
  ["invfsdcharging", () => !eliteState.status.fsdCharging],
  ["fsdcharging", () => eliteState.status.fsdCharging],
  ["invfsdcooldown", () => !eliteState.status.fsdCooldown],
  ["fsdcooldown", () => eliteState.status.fsdCooldown],
  ["invlowfuel", () => !eliteState.status.lowFuel],
  ["lowfuel", () => eliteState.status.lowFuel],
  ["invoverheating", () => !eliteState.status.overheating],
  ["overheating", () => eliteState.status.overheating],
  ["invhaslatlong", () => !eliteState.status.hasLatLong],
  ["haslatlong", () => eliteState.status.hasLatLong],
  ["invisindanger", () => !eliteState.status.isInDanger],
  ["isindanger", () => eliteState.status.isInDanger],
  ["invnightvision", () => !eliteState.status.nightVision],
  ["nightvision", () => eliteState.status.nightVision],
  ["invfsdjump", () => !eliteState.status.fsdJump],
  ["fsdjump", () => eliteState.status.fsdJump],
  ["invsrvhighbeam", () => !eliteState.status.srvHighBeam],
  ["srvhighbeam", () => eliteState.status.srvHighBeam],
  ["invintaxi", () => !eliteState.status.inTaxi],
  ["intaxi", () => eliteState.status.inTaxi],
  ["invinmulticrew", () => !eliteState.status.inMulticrew],
  ["inmulticrew", () => eliteState.status.inMulticrew],
  ["invglidemode", () => !eliteState.status.glideMode],
  ["glidemode", () => eliteState.status.glideMode],
  ["invtelepresencemulticrew", () => !eliteState.status.telepresenceMulticrew],
  ["telepresencemulticrew", () => eliteState.status.telepresenceMulticrew],
  ["invphysicalmulticrew", () => !eliteState.status.physicalMulticrew],
  ["physicalmulticrew", () => eliteState.status.physicalMulticrew],
  ["invfsdhyperdrivecharging", () => !eliteState.status.fsdHyperdriveCharging],
  ["fsdhyperdrivecharging", () => eliteState.status.fsdHyperdriveCharging],
  ["invsupercruiseovercharge", () => !eliteState.status.supercruiseOvercharge],
  ["supercruiseovercharge", () => eliteState.status.supercruiseOvercharge],
  ["invsupercruiseassist", () => !eliteState.status.supercruiseAssist],
  ["supercruiseassist", () => eliteState.status.supercruiseAssist]
];

export class ProfileSwitcher {
  private profiles: ParsedProfile[] = [];
  private readonly lastProfileByDevice = new Map<string, string>();
  private eliteRunning = false;
  private processTimer: NodeJS.Timeout | null = null;

  public start(manifestPath?: string): void {
    const target = manifestPath ?? path.resolve("manifest.json");
    this.loadProfiles(target);
    if (this.profiles.length === 0) {
      return;
    }

    this.checkEliteProcess();
    this.processTimer = setInterval(() => this.checkEliteProcess(), 3000);
    eliteState.on("status", () => void this.evaluate());
  }

  public stop(): void {
    if (this.processTimer) {
      clearInterval(this.processTimer);
      this.processTimer = null;
    }
  }

  private loadProfiles(manifestPath: string): void {
    if (!fs.existsSync(manifestPath)) {
      return;
    }
    try {
      const raw = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as { Profiles?: ManifestProfile[] };
      if (!Array.isArray(raw.Profiles)) {
        return;
      }

      this.profiles = raw.Profiles.map((p) => {
        const lower = p.Name.toLowerCase();
        const isMain = lower.includes("main") && !lower.includes("inmainship");
        const conditions: Array<() => boolean> = [];

        if (!isMain) {
          let remaining = lower;
          for (const [token, fn] of CONDITION_MATCHERS) {
            if (remaining.includes(token)) {
              conditions.push(fn);
              remaining = remaining.replace(token, "");
            }
          }
        }

        const hexToken = p.Name.split(" ")
          .map((part) => part.trim().toUpperCase())
          .find((part) => /^[0-9A-F]{6}$/.test(part));

        return {
          ...p,
          isMain,
          conditions,
          deviceIdFilter: hexToken
        };
      }).filter((p) => p.isMain || p.conditions.length > 0);
    } catch (err) {
      streamDeck.logger.warn(`Failed to parse manifest profiles: ${String(err)}`);
    }
  }

  private checkEliteProcess(): void {
    execFile("tasklist", ["/FI", "IMAGENAME eq EliteDangerous64.exe", "/NH"], { windowsHide: true }, (err, stdout) => {
      if (err) {
        this.eliteRunning = false;
        return;
      }
      this.eliteRunning = stdout.toLowerCase().includes("elitedangerous64.exe");
    });
  }

  private async evaluate(): Promise<void> {
    if (!this.eliteRunning || this.profiles.length === 0) {
      return;
    }

    for (const device of streamDeck.devices) {
      const matchingDeviceProfiles = this.profiles.filter(
        (p) => p.DeviceType === device.type && (!p.deviceIdFilter || device.id.toUpperCase().includes(p.deviceIdFilter))
      );

      if (matchingDeviceProfiles.length === 0) continue;

      let chosen: ParsedProfile | undefined;
      for (const profile of matchingDeviceProfiles) {
        if (!profile.isMain && profile.conditions.every((cond) => cond())) {
          chosen = profile;
          break;
        }
      }

      if (!chosen) {
        chosen = matchingDeviceProfiles.find((p) => p.isMain);
      }

      if (chosen && this.lastProfileByDevice.get(device.id) !== chosen.Name) {
        this.lastProfileByDevice.set(device.id, chosen.Name);
        try {
          await streamDeck.profiles.switchToProfile(device.id, chosen.Name);
        } catch (err) {
          streamDeck.logger.warn(`Failed to switch profile to ${chosen.Name}: ${String(err)}`);
        }
      }
    }
  }
}

export const profileSwitcher = new ProfileSwitcher();
