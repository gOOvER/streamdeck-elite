import fs from "node:fs";
import path from "node:path";
import streamDeck from "@elgato/streamdeck";
import { getSavedGamesFolder } from "../native/windowsNative.js";
import {
  eliteState,
  type RawCargoJson,
  type RawJournalEvent,
  type RawNavRouteJson,
  type RawStatusJson
} from "./eliteData.js";

const JOURNAL_FILE_PATTERN = /^Journal\..*\.log$/i;

export function getEliteJournalDirectory(): string {
  const savedGames = getSavedGamesFolder();
  return path.join(savedGames, "Frontier Developments", "Elite Dangerous");
}

function readJsonSafe<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const content = fs.readFileSync(filePath, "utf8").trim();
    if (!content) {
      return null;
    }
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export class EliteJournalWatcher {
  private readonly journalDir: string;
  private watcher: fs.FSWatcher | null = null;
  private pollTimer: NodeJS.Timeout | null = null;
  private currentJournalFile: string | null = null;
  private currentJournalOffset = 0;
  private lastStatusRaw = "";
  private lastCargoRaw = "";
  private lastNavRouteRaw = "";

  constructor(journalDir?: string) {
    this.journalDir = journalDir ?? getEliteJournalDirectory();
  }

  public start(): void {
    if (!fs.existsSync(this.journalDir)) {
      streamDeck.logger.warn(`Elite journal directory does not exist: ${this.journalDir}`);
      return;
    }

    streamDeck.logger.info(`Watching Elite Dangerous journal directory: ${this.journalDir}`);

    this.readStatusFile();
    this.readCargoFile();
    this.readNavRouteFile();
    this.scanAndReadJournal();

    try {
      this.watcher = fs.watch(this.journalDir, (_eventType, filename) => {
        if (!filename) {
          return;
        }
        const lower = filename.toLowerCase();
        if (lower === "status.json") {
          this.readStatusFile();
        } else if (lower === "cargo.json") {
          this.readCargoFile();
        } else if (lower === "navroute.json") {
          this.readNavRouteFile();
        } else if (JOURNAL_FILE_PATTERN.test(filename)) {
          this.scanAndReadJournal();
        }
      });
    } catch (err) {
      streamDeck.logger.warn(`fs.watch failed on journal directory, falling back to polling: ${String(err)}`);
    }

    // Resilient fallback poll every 500ms in case Windows misses a file notification
    this.pollTimer = setInterval(() => {
      this.readStatusFile();
      this.scanAndReadJournal();
    }, 500);
  }

  public stop(): void {
    if (this.watcher) {
      this.watcher.close();
      this.watcher = null;
    }
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private readStatusFile(): void {
    const filePath = path.join(this.journalDir, "Status.json");
    try {
      if (!fs.existsSync(filePath)) return;
      const content = fs.readFileSync(filePath, "utf8").trim();
      if (!content || content === this.lastStatusRaw) return;
      const parsed = JSON.parse(content) as RawStatusJson;
      this.lastStatusRaw = content;
      eliteState.handleStatusJson(parsed);
    } catch {
      // File may be mid-write by Elite Dangerous; next watch/poll tick will pick it up
    }
  }

  private readCargoFile(): void {
    const filePath = path.join(this.journalDir, "Cargo.json");
    try {
      if (!fs.existsSync(filePath)) return;
      const content = fs.readFileSync(filePath, "utf8").trim();
      if (!content || content === this.lastCargoRaw) return;
      const parsed = JSON.parse(content) as RawCargoJson;
      this.lastCargoRaw = content;
      eliteState.handleCargoJson(parsed);
    } catch {
      // Ignore transient read errors while Elite writes the file
    }
  }

  private readNavRouteFile(): void {
    const filePath = path.join(this.journalDir, "NavRoute.json");
    try {
      if (!fs.existsSync(filePath)) return;
      const content = fs.readFileSync(filePath, "utf8").trim();
      if (!content || content === this.lastNavRouteRaw) return;
      const parsed = JSON.parse(content) as RawNavRouteJson;
      this.lastNavRouteRaw = content;
      eliteState.handleNavRouteJson(parsed);
    } catch {
      // Ignore transient read errors
    }
  }

  private scanAndReadJournal(): void {
    try {
      const entries = fs
        .readdirSync(this.journalDir)
        .filter((name) => JOURNAL_FILE_PATTERN.test(name))
        .map((name) => {
          const full = path.join(this.journalDir, name);
          const stat = fs.statSync(full);
          return { full, mtimeMs: stat.mtimeMs, size: stat.size };
        })
        .sort((a, b) => b.mtimeMs - a.mtimeMs);

      if (entries.length === 0) {
        return;
      }

      const latest = entries[0];
      if (this.currentJournalFile !== latest.full) {
        this.currentJournalFile = latest.full;
        this.currentJournalOffset = 0;
      }

      if (latest.size <= this.currentJournalOffset) {
        return;
      }

      const fd = fs.openSync(latest.full, "r");
      try {
        const bytesToRead = latest.size - this.currentJournalOffset;
        const buffer = Buffer.alloc(bytesToRead);
        const bytesRead = fs.readSync(fd, buffer, 0, bytesToRead, this.currentJournalOffset);
        this.currentJournalOffset += bytesRead;

        const chunk = buffer.subarray(0, bytesRead).toString("utf8");
        const lines = chunk.split(/\r?\n/);
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const parsed = JSON.parse(trimmed) as RawJournalEvent;
            eliteState.handleJournalEvent(parsed);
          } catch {
            // Skip incomplete trailing line
          }
        }
      } finally {
        fs.closeSync(fd);
      }
    } catch {
      // Ignore transient IO errors
    }
  }
}

export { readJsonSafe };
