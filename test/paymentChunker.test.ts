import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { chunkPayment, createChunkPaymentHelper } from "../src/paymentChunker.js";
import { StellarSplitClient } from "../src/client.js";
import { ChunkResult } from "../src/types.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("chunkPayment", () => {
  const mockClient = {
    getInvoice: vi.fn(),
  } as unknown as StellarSplitClient;

  it("should split total amount into chunks", async () => {
    const results = await chunkPayment(mockClient, "123", 10000n, 3);
    
    // Should have 3 chunks
    expect(results.length).toBe(3);
    
    // Sum of chunks should equal total amount
    const sum = results.reduce((acc, r) => acc + r.amount, 0n);
    expect(sum).toBe(10000n);
  });

  it("should handle remainder in last chunk", async () => {
    const results = await chunkPayment(mockClient, "123", 10001n, 3);
    
    // First two chunks should be equal, last should have remainder
    expect(results[0].amount).toBe(3333n);
    expect(results[1].amount).toBe(3333n);
    expect(results[2].amount).toBe(3335n); // 3333 + 3333 + 3335 = 10001
  });

  it("should export createChunkPaymentHelper function", () => {
    expect(createChunkPaymentHelper).toBeDefined();
  });
});
