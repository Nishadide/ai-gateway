
import "dotenv/config";
import { Router } from "express";

import { AgentService } from "../services/agent.service";
import { GeminiAgentProvider } from "../providers/gemini-agent.provider";

import { ToolRegistry } from "../tools/tool.registry";
import { GetInvoiceBalanceTool } from "../tools/invoice-balance.tool";
import { GetInvoiceStatusTool } from "../tools/invoice-status.tool";
import { CalculateGSTTool } from "../tools/calculate-gst.tool";

import type {
    ToolContext
} from "../interfaces/tool.interface";

export function createAgentRouter() {

    const router = Router();

    // 1. Enable this learning endpoint explicitly
    if (
        process.env.ENABLE_AGENT_DEMO !== "true" ||
        process.env.AI_PROVIDER !== "gemini"
    ) {

        router.post("/ask", (_req, res) => {

            return res.status(503).json({
                error: "Agent demo is disabled"
            });
        });

        return router;
    }

    // 2. Load provider configuration
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL;

    if (!apiKey || !model) {
        throw new Error("Missing Gemini configuration");
    }

    // 3. Initialise the provider
    const provider = new GeminiAgentProvider(
        apiKey,
        model
    );

    // 4. Register approved tools
    const registry = new ToolRegistry();

    registry.register(new GetInvoiceBalanceTool());
    registry.register(new GetInvoiceStatusTool());
    registry.register(new CalculateGSTTool());

    // 5. Initialise the Agent Service
    const agent = new AgentService(
        provider,
        registry,
        {
            maxIterations: Number(
                process.env.AGENT_MAX_ITERATIONS ?? "5"
            ),

            maxToolCalls: Number(
                process.env.AGENT_MAX_TOOL_CALLS ?? "10"
            ),

            workflowTimeoutMs: Number(
                process.env.AGENT_TIMEOUT_MS ?? "60000"
            ),

            providerTimeoutMs: Number(
                process.env.AI_TIMEOUT_MS ?? "30000"
            ),

            toolTimeoutMs: Number(
                process.env.TOOL_TIMEOUT_MS ?? "30000"
            )
        }
    );

    // 6. Create the endpoint
    router.post("/ask", async (req, res) => {

        const { question } = req.body ?? {};

        // 7. Validate untrusted input
        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.length > 10000
        ) {
            return res.status(400).json({
                error: "Invalid question"
            });
        }

        // 8. Simulated authentication context
        // FOR LOCAL DEMONSTRATION ONLY
        const context: ToolContext = {
            userId: "USER-001",
            tenantId: "ORG-001",
            permissions: ["invoice:read"]
        };

        try {

            // 9. Execute the agent
            const result = await agent.ask(
                question.trim(),
                context
            );

            // 10. Return the structured response
            return res.status(200).json(result);

        } catch {

            // Do not expose financial data or internal errors
            console.error("Agent request failed");

            return res.status(502).json({
                error: "Unable to complete agent request"
            });
        }
    });

    return router;
}
