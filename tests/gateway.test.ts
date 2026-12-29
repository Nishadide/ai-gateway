import { describe, it, expect, vi } from "vitest";
import { AIGateway } from "../src/services/gateway.service";
import type { AIProvider } from "../src/interfaces/ai-provider.interface";

describe("AIGateway", () => {

    // Test 1: Successful response
    it("should return a successful provider response", async () => {
        const mockResponse = {
            provider: "mock",
            model: "mock-model-v1",
            text: "Test response",
            latencyMs: 0
        };

        const provider: AIProvider = {
            generate: vi.fn().mockResolvedValue(mockResponse)
        };

        const gateway = new AIGateway(provider);
        const result = await gateway.generate("Hello");

        expect(result).toEqual(mockResponse);
        expect(provider.generate).toHaveBeenCalledWith(
    "Hello",
    expect.any(AbortSignal)
);
        expect(provider.generate).toHaveBeenCalledTimes(1);
    });

    // Test 2: Provider error
    it("should propagate provider errors", async () => {
        const provider: AIProvider = {
            generate: vi.fn().mockRejectedValue(
                new Error("Provider unavailable")
            )
        };

        const gateway = new AIGateway(provider);

        await expect(
            gateway.generate("Hello")
        ).rejects.toThrow("Provider unavailable");

        expect(provider.generate).toHaveBeenCalledTimes(1);
    });

    // Test 3: Provider timeout
    it("should reject when provider exceeds timeout", async () => {
        const provider: AIProvider = {
            generate: vi.fn().mockImplementation(
                () => new Promise(resolve => {
                    setTimeout(() => {
                        resolve({
                            provider: "mock",
                            model: "mock-model-v1",
                            text: "Delayed response",
                            latencyMs: 100
                        });
                    }, 100);
                })
            )
        };

        const gateway = new AIGateway(provider, 20);

        await expect(
            gateway.generate("Hello")
        ).rejects.toThrow("AI provider request timed out");

        expect(provider.generate).toHaveBeenCalledTimes(1);
    });
it("should signal cancellation when provider times out", async () => {

    let cancelled = false;

    const provider: AIProvider = {
        generate: vi.fn().mockImplementation(
            (_prompt: string, signal?: AbortSignal) =>
                new Promise((_, reject) => {
                    signal?.addEventListener("abort", () => {
                        cancelled = true;
                        reject(new Error("Request cancelled"));
                    }, { once: true });
                })
        )
    };

    const gateway = new AIGateway(provider, 20);

    await expect(
        gateway.generate("Hello")
    ).rejects.toThrow("AI provider request timed out");

    expect(cancelled).toBe(true);
    expect(provider.generate).toHaveBeenCalledTimes(1);
});
it("should reject invalid timeout configuration", () => {

    const provider: AIProvider = {
        generate: vi.fn()
    };

    const invalidTimeouts = [
        0,
        -5000,
        NaN,
        Infinity,
        1.5
    ];

    for (const timeout of invalidTimeouts) {
        expect(
            () => new AIGateway(provider, timeout)
        ).toThrow("Invalid timeout configuration");
    }
});

});