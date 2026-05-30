import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { PaymentRouter, createPaymentRouter } from "../src/paymentRouter.js";
import { StellarSplitClient } from "../src/client.js";
import { Invoice } from "../src/types.js";

// Mock the StellarSplitClient
const mockClient = {
  getInvoice: vi.fn(),
} as unknown as StellarSplitClient;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("PaymentRouter", () => {
  let router: PaymentRouter;

  beforeEach(() => {
    router = new PaymentRouter(mockClient);
  });

  it("should find optimal route with lowest fee", async () => {
    // Mock invoice data
    const mockInvoice: Invoice = {
      id: "123",
      creator: "GABC123...",
      recipients: [{ address: "GDEF456...", amount: 1000n }],
      token: "USDC_CONTRACT",
      deadline: 1234567890,
      funded: 0n,
      status: "Pending",
      payments: [],
      recurring: false,
    };

    vi.spyOn(mockClient, "getInvoice").mockResolvedValue(mockInvoice);

    const result = await router.findOptimalRoute("123", 10000n);
    
    // Should return the route with lowest estimatedFee
    expect(result.estimatedFee).toBeLessThanOrEqual(10n); // 0.1% of 10000n
  });

  it("should export createPaymentRouter function", () => {
    expect(createPaymentRouter).toBeDefined();
  });
});
