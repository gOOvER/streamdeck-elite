import {
  action,
  type DialDownEvent,
  type DialRotateEvent,
  type DialUpEvent,
  SingletonAction,
  type TouchTapEvent,
  type WillDisappearEvent
} from "@elgato/streamdeck";
import {
  executeEliteFunction,
  executeEliteFunctionDown,
  executeEliteFunctionUp
} from "../elite/eliteKeys.js";

export type DialSettings = {
  functioncw?: string;
  functionccw?: string;
  functionpress?: string;
  functiontouchpress?: string;
  functiontouchlongpress?: string;
};

interface DialRotationState {
  activeDirection: "cw" | "ccw" | null;
  activeFunction?: string;
  releaseTimer?: NodeJS.Timeout;
}

const DIAL_RELEASE_DEBOUNCE_MS = 120;

@action({ UUID: "com.goover.elite.dial" })
export class DialAction extends SingletonAction<DialSettings> {
  private readonly rotationStates = new Map<string, DialRotationState>();

  private getState(id: string): DialRotationState {
    let state = this.rotationStates.get(id);
    if (!state) {
      state = { activeDirection: null };
      this.rotationStates.set(id, state);
    }
    return state;
  }

  private async releaseRotation(id: string): Promise<void> {
    const state = this.rotationStates.get(id);
    if (!state) return;

    if (state.releaseTimer) {
      clearTimeout(state.releaseTimer);
      state.releaseTimer = undefined;
    }

    if (state.activeDirection && state.activeFunction) {
      const fn = state.activeFunction;
      state.activeDirection = null;
      state.activeFunction = undefined;
      await executeEliteFunctionUp(fn);
    }
  }

  public override async onWillDisappear(ev: WillDisappearEvent<DialSettings>): Promise<void> {
    await this.releaseRotation(ev.action.id);
    this.rotationStates.delete(ev.action.id);
  }

  public override async onDialRotate(ev: DialRotateEvent<DialSettings>): Promise<void> {
    const ticks = ev.payload.ticks;
    if (ticks === 0) return;

    const dir: "cw" | "ccw" = ticks > 0 ? "cw" : "ccw";
    const fn = dir === "cw" ? ev.payload.settings.functioncw : ev.payload.settings.functionccw;
    if (!fn) return;

    const state = this.getState(ev.action.id);

    if (state.activeDirection && state.activeDirection !== dir) {
      await this.releaseRotation(ev.action.id);
    }

    if (state.releaseTimer) {
      clearTimeout(state.releaseTimer);
    }

    if (!state.activeDirection) {
      state.activeDirection = dir;
      state.activeFunction = fn;
      await executeEliteFunctionDown(fn);
    }

    state.releaseTimer = setTimeout(() => {
      void this.releaseRotation(ev.action.id);
    }, DIAL_RELEASE_DEBOUNCE_MS);
  }

  public override async onDialDown(ev: DialDownEvent<DialSettings>): Promise<void> {
    await executeEliteFunctionDown(ev.payload.settings.functionpress);
  }

  public override async onDialUp(ev: DialUpEvent<DialSettings>): Promise<void> {
    await executeEliteFunctionUp(ev.payload.settings.functionpress);
  }

  public override async onTouchTap(ev: TouchTapEvent<DialSettings>): Promise<void> {
    const fn = ev.payload.hold ? ev.payload.settings.functiontouchlongpress : ev.payload.settings.functiontouchpress;
    await executeEliteFunction(fn);
  }
}
