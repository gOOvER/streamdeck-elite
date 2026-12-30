import {
  type DidReceiveSettingsEvent,
  type KeyAction,
  SingletonAction,
  type WillAppearEvent,
  type WillDisappearEvent
} from "@elgato/streamdeck";
import { eliteState } from "../elite/eliteData.js";

export type EliteJsonObject = {
  [key: string]: string | number | boolean | null | undefined;
};

export abstract class BaseStatefulEliteAction<T extends EliteJsonObject> extends SingletonAction<T> {
  private readonly instances = new Map<string, { action: KeyAction<T>; settings: T }>();
  private readonly lastRenderedImage = new Map<string, string>();
  private readonly onStateChange: () => void;

  constructor() {
    super();
    this.onStateChange = () => {
      void this.refreshAll();
    };
    eliteState.on("change", this.onStateChange);
  }

  public override async onWillAppear(ev: WillAppearEvent<T>): Promise<void> {
    if (!ev.action.isKey()) return;
    this.instances.set(ev.action.id, { action: ev.action, settings: ev.payload.settings });
    this.lastRenderedImage.delete(ev.action.id);
    await this.refreshInstance(ev.action, ev.payload.settings);
  }

  public override onWillDisappear(ev: WillDisappearEvent<T>): void {
    this.instances.delete(ev.action.id);
    this.lastRenderedImage.delete(ev.action.id);
  }

  public override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<T>): Promise<void> {
    if (!ev.action.isKey()) return;
    this.instances.set(ev.action.id, { action: ev.action, settings: ev.payload.settings });
    this.lastRenderedImage.delete(ev.action.id);
    await this.refreshInstance(ev.action, ev.payload.settings);
  }

  protected async refreshAll(): Promise<void> {
    for (const { action, settings } of this.instances.values()) {
      await this.refreshInstance(action, settings);
    }
  }

  protected async refreshInstance(action: KeyAction<T>, settings: T): Promise<void> {
    const rendered = this.renderImage(settings);
    if (!rendered) {
      return;
    }
    if (this.lastRenderedImage.get(action.id) === rendered) {
      return;
    }
    this.lastRenderedImage.set(action.id, rendered);
    await action.setImage(rendered);
  }

  protected abstract renderImage(settings: T): string | null;
}
