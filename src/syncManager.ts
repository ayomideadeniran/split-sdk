import { StellarSplitClient } from "./client.js";
import { Invoice } from "./types.js";

/**
 * Result of a sync operation.
 */
export interface SyncResult {
  synced: number;
  failed: number;
  errors: string[];
}

/**
 * Sync manager that continuously synchronizes local invoice state with on-chain state.
 */
export class SyncManager {
  private client: StellarSplitClient;
  private watchedInvoices: Set<string> = new Set();
  private syncInterval: number = 5000; // 5 seconds default
  private syncTimer: NodeJS.Timeout | null = null;
  
  constructor(client: StellarSplitClient) {
    this.client = client;
  }

  /**
   * Add an invoice ID to the sync set.
   * 
   * @param invoiceId - The invoice ID to watch
   */
  watch(invoiceId: string): void {
    this.watchedInvoices.add(invoiceId);
    
    // Start sync timer if not already running
    if (!this.syncTimer) {
      this.startSyncLoop();
    }
  }

  /**
   * Remove an invoice ID from the sync set.
   * 
   * @param invoiceId - The invoice ID to unwatch
   */
  unwatch(invoiceId: string): void {
    this.watchedInvoices.delete(invoiceId);
    
    // Stop sync timer if no invoices are being watched
    if (this.watchedInvoices.size === 0 && this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  /**
   * Start the continuous sync loop.
   */
  private startSyncLoop(): void {
    this.syncTimer = setInterval(async () => {
      await this.syncAllWatchedInvoices();
    }, this.syncInterval);
  }

  /**
   * Sync all watched invoices with on-chain state.
   * 
   * @returns Promise resolving to SyncResult
   */
  private async syncAllWatchedInvoices(): Promise<SyncResult> {
    const results: SyncResult = {
      synced: 0,
      failed: 0,
      errors: []
    };

    const promises = Array.from(this.watchedInvoices).map(async (invoiceId) => {
      try {
        const invoice = await this.client.getInvoice(invoiceId);
        // In a real implementation, this would emit 'change' events
        // when the invoice state differs from local cache
        results.synced++;
      } catch (error) {
        results.failed++;
        results.errors.push(`Failed to sync ${invoiceId}: ${error instanceof Error ? error.message : String(error)}`);
      }
    });

    await Promise.all(promises);
    return results;
  }

  /**
   * Get the current list of watched invoices.
   * 
   * @returns Array of watched invoice IDs
   */
  getWatchedInvoices(): string[] {
    return Array.from(this.watchedInvoices);
  }

  /**
   * Stop the sync loop and clear all watchers.
   */
  stop(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
    this.watchedInvoices.clear();
  }
}

/**
 * Creates a new SyncManager instance.
 * 
 * @param client - The StellarSplitClient instance to use
 * @returns A new SyncManager instance
 */
export function createSyncManager(client: StellarSplitClient): SyncManager {
  return new SyncManager(client);
}
