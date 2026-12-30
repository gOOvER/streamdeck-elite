import {
  action,
  type DialAction as SdDialAction,
  type DialDownEvent,
  type DialRotateEvent,
  type DialUpEvent,
  SingletonAction,
  type TouchTapEvent,
  type WillAppearEvent,
  type WillDisappearEvent
} from "@elgato/streamdeck";
import { eliteState } from "../elite/eliteData.js";
import {
  executeEliteFunction,
  executeEliteFunctionDown,
  executeEliteFunctionUp
} from "../elite/eliteKeys.js";

export type FiregroupDialSettings = {
  functionpress?: string;
  functiontouchpress?: string;
  functiontouchlongpress?: string;
};

@action({ UUID: "com.goover.elite.firegroupdial" })
export class FiregroupDialAction extends SingletonAction<FiregroupDialSettings> {
  private readonly dials = new Map<string, SdDialAction<FiregroupDialSettings>>();
  private lastFiregroup = -1;

  constructor() {
    super();
    eliteState.on("change", () => {
      if (eliteState.status.firegroup !== this.lastFiregroup) {
        this.lastFiregroup = eliteState.status.firegroup;
        void this.updateAllFeedback();
      }
    });
  }

  private getLabel(): string {
    const letter = String.fromCharCode(65 + Math.max(0, Math.min(25, eliteState.status.firegroup)));
    return `FG : ${letter}`;
  }

  private async updateAllFeedback(): Promise<void> {
    const value = this.getLabel();
    for (const dial of this.dials.values()) {
      await dial.setFeedback({ value });
    }
  }

  public override async onWillAppear(ev: WillAppearEvent<FiregroupDialSettings>): Promise<void> {
    if (!ev.action.isDial()) return;
    this.dials.set(ev.action.id, ev.action);
    this.lastFiregroup = eliteState.status.firegroup;
    await ev.action.setFeedback({ value: this.getLabel() });
  }

  public override onWillDisappear(ev: WillDisappearEvent<FiregroupDialSettings>): void {
    this.dials.delete(ev.action.id);
  }

  public override async onDialRotate(ev: DialRotateEvent<FiregroupDialSettings>): Promise<void> {
    const ticks = ev.payload.ticks;
    const fn = ticks > 0 ? "CycleFireGroupNext" : "CycleFireGroupPrevious";
    const steps = Math.abs(ticks);
    for (let i = 0; i < steps; i++) {
      await executeEliteFunction(fn);
    }
  }

  public override async onDialDown(ev: DialDownEvent<FiregroupDialSettings>): Promise<void> {
    await executeEliteFunctionDown(ev.payload.settings.functionpress);
  }

  public override async onDialUp(ev: DialUpEvent<FiregroupDialSettings>): Promise<void> {
    await executeEliteFunctionUp(ev.payload.settings.functionpress);
  }

  public override async onTouchTap(ev: TouchTapEvent<FiregroupDialSettings>): Promise<void> {
    const fn = ev.payload.hold ? ev.payload.settings.functiontouchlongpress : ev.payload.settings.functiontouchpress;
    await executeEliteFunction(fn);
  }
}
