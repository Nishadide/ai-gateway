
import { describe, it, expect, vi } from "vitest";

import { AgentService } from "../src/services/agent.service";
import { ToolRegistry } from "../src/tools/tool.registry";
import { GetInvoiceBalanceTool } from "../src/tools/invoice-balance.tool";
import { CalculateGSTTool } from "../src/tools/calculate-gst.tool";

import type {
    AgentProvider,
    AgentResponse
} from "../src/interfaces/agent-provider.interface";

import type {
    ToolContext
} from "../src/interfaces/tool.interface";

describe("AgentService", () => {

    const context: ToolContext = {
        userId: "USER-001",
        tenantId: "ORG-001",
        permissions: ["invoice:read"]
    };

    function createRegistry(): ToolRegistry {

        const registry = new ToolRegistry();

        registry.register(new GetInvoiceBalanceTool());
        registry.register(new CalculateGSTTool());

        return registry;
    }

    // Reusable mock model response
    function balanceCall(
        invoiceId = "INV-101"
    ): AgentResponse {

        return {
            id: "INTERACTION-001",
            status: "requires_action",
            text: "",
            toolCalls: [
                {
                    id: "CALL-001",
                    name: "getInvoiceBalance",
                    arguments: { invoiceId }
                }
            ]
        };
    }

    // Reusable completed response
    function completed(
        text: string
    ): AgentResponse {

        return {
            id: "INTERACTION-FINAL",
            status: "completed",
            text,
            toolCalls: []
        };
    }

    // 1. Successful single-tool execution
    it("should execute a tool and return a final answer", async () => {

        const provider: AgentProvider = {

            start: vi.fn()
                .mockResolvedValue(balanceCall()),

            resume: vi.fn()
                .mockResolvedValue(
                    completed("Outstanding balance is AUD 5,000.00")
                )
        };

        const agent = new AgentService(
            provider,
            createRegistry()
        );

        const result = await agent.ask(
            "What is the invoice balance?",
            context
        );

        expect(result.answer).toBe(
            "Outstanding balance is AUD 5,000.00"
        );

        expect(result.metrics).toMatchObject({
            iterations: 1,
            totalToolCalls: 1
        });

        expect(result.toolResults[0]).toMatchObject({
            name: "getInvoiceBalance",
            data: {
                outstandingCents: 500000
            }
        });

        expect(provider.start).toHaveBeenCalledTimes(1);
        expect(provider.resume).toHaveBeenCalledTimes(1);
    });

    // 2. Multiple dependent tool rounds
    it("should support dependent tool execution", async () => {

        const provider: AgentProvider = {

            start: vi.fn()
                .mockResolvedValue(balanceCall()),

            resume: vi.fn()

                .mockResolvedValueOnce({
                    id: "INTERACTION-002",
                    status: "requires_action",
                    text: "",
                    toolCalls: [
                        {
                            id: "CALL-002",
                            name: "calculateGST",
                            arguments: {
                                amountCents: 500000,
                                taxRatePercent: 10
                            }
                        }
                    ]
                })

                .mockResolvedValueOnce(
                    completed("Calculated GST is AUD 500.00")
                )
        };

        const agent = new AgentService(
            provider,
            createRegistry()
        );

        const result = await agent.ask(
            "Retrieve balance and calculate ten percent",
            context
        );

        expect(result.metrics).toMatchObject({
            iterations: 2,
            totalToolCalls: 2
        });

        expect(result.toolResults[1]).toMatchObject({
            name: "calculateGST",
            data: {
                gstCents: 50000,
                totalCents: 550000
            }
        });

        expect(provider.resume).toHaveBeenCalledTimes(2);

        // Confirm first tool result reaches the model
        expect(provider.resume).toHaveBeenNthCalledWith(
            1,
            "INTERACTION-001",
            [
                expect.objectContaining({
                    callId: "CALL-001",
                    name: "getInvoiceBalance",
                    data: expect.objectContaining({
                        outstandingCents: 500000
                    })
                })
            ],
            expect.any(Array),
            expect.any(AbortSignal)
        );
    });

    // 3. Cross-tenant access rejection
    it("should stop when unauthorised invoice access is requested", async () => {

        const provider: AgentProvider = {
            start: vi.fn()
                .mockResolvedValue(balanceCall("INV-103")),

            resume: vi.fn()
        };

        const agent = new AgentService(
            provider,
            createRegistry()
        );

        await expect(
            agent.ask("Retrieve INV-103", context)
        ).rejects.toThrow("TOOL_EXECUTION_FAILED");

        // No further model request after tool failure
        expect(provider.resume).not.toHaveBeenCalled();
    });

    // 4. Maximum iteration protection
    it("should stop when the iteration limit is reached", async () => {

        const provider: AgentProvider = {

            start: vi.fn()
                .mockResolvedValue(balanceCall()),

            resume: vi.fn()
                .mockResolvedValue(balanceCall())
        };

        const agent = new AgentService(
            provider,
            createRegistry(),
            {
                maxIterations: 2
            }
        );

        await expect(
            agent.ask("Keep retrieving invoice balance", context)
        ).rejects.toThrow(
            "Maximum agent iterations exceeded"
        );

        expect(provider.resume).toHaveBeenCalledTimes(2);
    });

    // 5. Maximum tool call protection
    it("should enforce the total tool call limit", async () => {

        const provider: AgentProvider = {

            start: vi.fn().mockResolvedValue({
                id: "INTERACTION-001",
                status: "requires_action",
                text: "",
                toolCalls: [
                    {
                        id: "CALL-001",
                        name: "getInvoiceBalance",
                        arguments: {
                            invoiceId: "INV-101"
                        }
                    },
                    {
                        id: "CALL-002",
                        name: "getInvoiceBalance",
                        arguments: {
                            invoiceId: "INV-102"
                        }
                    }
                ]
            }),

            resume: vi.fn()
        };

        const agent = new AgentService(
            provider,
            createRegistry(),
            {
                maxToolCalls: 1
            }
        );

        await expect(
            agent.ask("Retrieve two invoice balances", context)
        ).rejects.toThrow(
            "Maximum tool calls exceeded"
        );

        expect(provider.resume).not.toHaveBeenCalled();
    });

    // 6. Provider failure handling
    it("should propagate provider errors", async () => {

        const provider: AgentProvider = {
            start: vi.fn()
                .mockRejectedValue(
                    new Error("Provider unavailable")
                ),

            resume: vi.fn()
        };

        const agent = new AgentService(
            provider,
            createRegistry()
        );

        await expect(
            agent.ask("Retrieve invoice balance", context)
        ).rejects.toThrow("Provider unavailable");

        expect(provider.resume).not.toHaveBeenCalled();
    });

    // 7. Invalid configuration
    it("should reject invalid agent configuration", () => {

        const provider: AgentProvider = {
            start: vi.fn(),
            resume: vi.fn()
        };

        expect(() =>
            new AgentService(
                provider,
                createRegistry(),
                {
                    maxIterations: 0
                }
            )
        ).toThrow("Invalid agent configuration");
    });
});
