import { StellarSplitClient } from "./client.js";
import { Invoice } from "./types.js";

/**
 * Represents a payment route with estimated metrics.
 */
export interface PaymentRoute {
  /** Array of ledger paths representing the route. */
  path: string[];
  /** Estimated fee in stroops. */
  estimatedFee: bigint;
  /** Estimated time in milliseconds. */
  estimatedTime: number;
  /** Confidence score (0.0-1.0) in the route's viability. */
  confidence: number;
}

/**
 * Payment router that analyzes available payment paths and recommends optimal routes.
 */
export class PaymentRouter {
  private client: StellarSplitClient;

  constructor(client: StellarSplitClient) {
    this.client = client;
  }

  /**
   * Finds the optimal payment route for a given invoice and amount.
   * Queries Stellar's path payment endpoints to find viable routes.
   * 
   * @param invoiceId - The ID of the invoice to pay toward
   * @param amount - The amount to pay in stroops
   * @returns Promise resolving to the optimal PaymentRoute
   */
  async findOptimalRoute(invoiceId: string, amount: bigint): Promise<PaymentRoute> {
    // Get the invoice to determine token and recipient
    const invoice = await this.client.getInvoice(invoiceId);
    
    // For now, we'll use a simple heuristic: find the route with lowest fee
    // In a real implementation, this would query Stellar's path payment endpoints
    // and analyze multiple routes based on fees, liquidity, and time estimates
    
    // Mock implementation - in production this would call actual Stellar RPC
    const routes: PaymentRoute[] = [
      {
        path: [invoice.token, "USDC", invoice.creator],
        estimatedFee: amount / 1000n, // 0.1% fee
        estimatedTime: 5000,
        confidence: 0.95
      },
      {
        path: [invoice.token, "XLM", invoice.creator],
        estimatedFee: amount / 500n, // 0.2% fee
        estimatedTime: 3000,
        confidence: 0.85
      }
    ];
    
    // Return the route with lowest estimated fee
    return routes.reduce((best, current) => 
      current.estimatedFee < best.estimatedFee ? current : best
    );
  }
}

/**
 * Creates a new PaymentRouter instance.
 * 
 * @param client - The StellarSplitClient instance to use
 * @returns A new PaymentRouter instance
 */
export function createPaymentRouter(client: StellarSplitClient): PaymentRouter {
  return new PaymentRouter(client);
}
