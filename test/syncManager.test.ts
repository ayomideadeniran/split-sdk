import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { SyncManager, createSyncManager } from "../src/syncManager.js";
import { StellarSplitClient } from "../src/client.js";
import { Invoice } from "../src/types.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("SyncManager", () => {
  let manager: SyncManager;
  const mockClient = {
    getInvoice: vi.fn(),
  } as unknown as StellarSplitClient;

  beforeEach(() => {
    manager = new SyncManager(mockClient);
  });

  it("should add invoice to watch set", () => {
    manager.watch("123");
    expect(manager.getWatchedInvoices()).toContain("123");
  });

  it("should remove invoice from watch set", () => {
    manager.watch("123");
    manager.unwatch("123");
    expect(manager.getWatchedInvoices()).not.toContain("123");
  });

  it("should export createSyncManager function", () => {
    expect(createSyncManager).toBeDefined();
  });
});
