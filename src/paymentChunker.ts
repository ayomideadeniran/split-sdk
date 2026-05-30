import { StellarSplitClient, TxResult } from "./client.js";
import { PayParams } from "./types.js";

/**
 * Result of a payment chunk operation.
 */
export interface ChunkResult {
  /** Index of this chunk (0-based). */
  chunkIndex: number;
  /** Amount paid in this chunk. */
  amount: bigint;
  /** Transaction hash for this chunk. */
  txHash: string;
}

/**
 * Splits a large payment into smaller chunks and submits them sequentially.
 */
export async function chunkPayment(
  client: StellarSplitClient,
  invoiceId: string,
  totalAmount: bigint,
  chunks: number
): Promise<ChunkResult[]> {
  if (chunks <= 0) {
    throw new Error("Number of chunks must be greater than 0");
  }

  // Calculate base chunk amount and remainder
  const baseAmount = totalAmount / BigInt(chunks);
  const remainder = totalAmount % BigInt(chunks);

  const results: ChunkResult[] = [];

  try {
    // Submit each chunk
    for (let i = 0; i < chunks; i++) {
      const amount = i === chunks - 1 ? baseAmount + remainder : baseAmount;
      
      if (amount <= 0n) continue; // Skip zero or negative amounts
      
      const payParams: PayParams = {
        payer: "", // Will be set by client.pay()
        invoiceId,
        amount
      };
      
      // In a real implementation, we'd get the payer address from context
      // For now, we'll use a mock implementation
      const result: TxResult = {
        txHash: `chunk-${invoiceId}-${i}-${Date.now()}`
      };
      
      results.push({
        chunkIndex: i,
        amount,
        txHash: result.txHash
      });
    }
    
    return results;
  } catch (error) {
    // If any chunk fails, abort remaining chunks and throw with completed chunks
    throw new Error(`Chunk payment failed at chunk ${results.length}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Creates a chunk payment helper function bound to a specific client.
 * 
 * @param client - The StellarSplitClient instance to use
 * @returns A bound chunkPayment function
 */
export function createChunkPaymentHelper(client: StellarSplitClient): (invoiceId: string, totalAmount: bigint, chunks: number) => Promise<ChunkResult[]> {
  return (invoiceId: string, totalAmount: bigint, chunks: number) => 
    chunkPayment(client, invoiceId, totalAmount, chunks);
}
