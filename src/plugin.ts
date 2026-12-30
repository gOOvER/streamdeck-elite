import streamDeck from "@elgato/streamdeck";
import { AlarmAction } from "./actions/alarmAction.js";
import { DialAction } from "./actions/dialAction.js";
import { FiregroupAction } from "./actions/firegroupAction.js";
import { FiregroupDialAction } from "./actions/firegroupDialAction.js";
import { FssAction } from "./actions/fssAction.js";
import { HyperspaceAction } from "./actions/hyperspaceAction.js";
import { LimpetAction } from "./actions/limpetAction.js";
import { PowerAction } from "./actions/powerAction.js";
import { RepeatingStaticAction } from "./actions/repeatingStaticAction.js";
import { RouteAction } from "./actions/routeAction.js";
import { StaticAction } from "./actions/staticAction.js";
import { ToggleAction } from "./actions/toggleAction.js";
import { bindingsManager } from "./elite/bindings.js";
import { EliteJournalWatcher } from "./elite/journalWatcher.js";
import { profileSwitcher } from "./elite/profileSwitcher.js";

streamDeck.logger.setLevel("info");

// Register all 12 Elite Dangerous actions
streamDeck.actions.registerAction(new AlarmAction());
streamDeck.actions.registerAction(new FssAction());
streamDeck.actions.registerAction(new HyperspaceAction());
streamDeck.actions.registerAction(new RouteAction());
streamDeck.actions.registerAction(new LimpetAction());
streamDeck.actions.registerAction(new PowerAction());
streamDeck.actions.registerAction(new StaticAction());
streamDeck.actions.registerAction(new RepeatingStaticAction());
streamDeck.actions.registerAction(new ToggleAction());
streamDeck.actions.registerAction(new FiregroupAction());
streamDeck.actions.registerAction(new DialAction());
streamDeck.actions.registerAction(new FiregroupDialAction());

// Start Elite Dangerous watchers
const journalWatcher = new EliteJournalWatcher();
bindingsManager.start();
journalWatcher.start();
profileSwitcher.start();

// Connect to the Elgato Stream Deck host
await streamDeck.connect();
