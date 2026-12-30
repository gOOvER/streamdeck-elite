import { action, type KeyDownEvent, type KeyUpEvent, SingletonAction } from "@elgato/streamdeck";
import { executeEliteFunctionDown, executeEliteFunctionUp } from "../elite/eliteKeys.js";

export type RepeatingStaticSettings = {
  function?: string;
};

@action({ UUID: "com.goover.elite.repeatingstatic" })
export class RepeatingStaticAction extends SingletonAction<RepeatingStaticSettings> {
  public override async onKeyDown(ev: KeyDownEvent<RepeatingStaticSettings>): Promise<void> {
    await executeEliteFunctionDown(ev.payload.settings.function);
  }

  public override async onKeyUp(ev: KeyUpEvent<RepeatingStaticSettings>): Promise<void> {
    await executeEliteFunctionUp(ev.payload.settings.function);
  }
}
