import { describe, it, expect, vi } from "vitest";

import { ToolExecutor } from "../src/tools/tool.executor";
import { ToolRegistry } from "../src/tools/tool.registry";
import { GetInvoiceBalanceTool } from "../src/tools/invoice-balance.tool";

import type {
    Tool,
    ToolContext
} from "../src/interfaces/tool.interface";

describe("ToolExecutor", () => {

    const context: ToolContext = {
        userId: "USER-001",
        tenantId: "ORG-001",
        permissions: ["invoice:read"]
    };

    it("should execute a registered tool successfully", async () => {

        const registry = new ToolRegistry();

        registry.register(new GetInvoiceBalanceTool());

        const executor = new ToolExecutor(registry);

        const result = await executor.execute(
            "getInvoiceBalance",
            { invoiceId: "INV-101" },
            context
        );

        expect(result).toMatchObject({
            success: true,
            tool: "getInvoiceBalance",
            data: {
                invoiceId: "INV-101",
                outstandingCents: 500000,
                currency: "AUD"
            }
        });
    });

    it("should reject unknown tools", async () => {

        const executor = new ToolExecutor(
            new ToolRegistry()
        );

        const result = await executor.execute(
            "deleteInvoice",
            { invoiceId: "INV-101" },
            context
        );

        expect(result).toMatchObject({
            success: false,
            error: {
                code: "UNKNOWN_TOOL"
            }
        });
    });

    it("should handle tool execution failures safely", async () => {

        const registry = new ToolRegistry();

        registry.register(new GetInvoiceBalanceTool());

        const executor = new ToolExecutor(registry);

        const result = await executor.execute(
            "getInvoiceBalance",
            { invoiceId: "INV-103" },
            context
        );

        expect(result).toMatchObject({
            success: false,
            error: {
                code: "TOOL_EXECUTION_FAILED"
            }
        });
    });

    it("should return a timeout and signal cancellation", async () => {

        let receivedSignal: AbortSignal | undefined;

        const slowTool: Tool = {
            definition: {
                name: "slowTool",
                description: "Simulates a slow operation",
                parameters: {}
            },

            execute: vi.fn(
                async (_args, _context, signal) => {

                    receivedSignal = signal;

                    return new Promise((_resolve, reject) => {

                        signal?.addEventListener(
                            "abort",
                            () => reject(new Error("Cancelled")),
                            { once: true }
                        );
                    });
                }
            )
        };

        const registry = new ToolRegistry();

        registry.register(slowTool);

        const executor = new ToolExecutor(registry, 20);

        const result = await executor.execute(
            "slowTool",
            {},
            context
        );

        expect(result).toMatchObject({
            success: false,
            error: {
                code: "TOOL_TIMEOUT"
            }
        });

        expect(receivedSignal?.aborted).toBe(true);
    });

    it("should reject invalid timeout configuration", () => {

        expect(() =>
            new ToolExecutor(new ToolRegistry(), 0)
        ).toThrow("Invalid tool timeout configuration");
    });
});