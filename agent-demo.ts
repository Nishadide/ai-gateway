
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

import { ToolRegistry } from "./src/tools/tool.registry";
import { ToolExecutor } from "./src/tools/tool.executor";

import { GetInvoiceBalanceTool } from "./src/tools/invoice-balance.tool";
import { GetInvoiceStatusTool } from "./src/tools/invoice-status.tool";
import { CalculateGSTTool } from "./src/tools/calculate-gst.tool";

import type {
    ToolContext
} from "./src/interfaces/tool.interface";

async function main() {

    // 1. Load configuration
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL;

    if (!apiKey || !model) {
        throw new Error("Missing Gemini configuration");
    }

    const ai = new GoogleGenAI({ apiKey });

    const maxIterations = 5;
    const maxToolCalls = 10;
    const workflowTimeoutMs = 60000;

    const providerTimeoutMs = 30000;

    const toolTimeoutMs = Number(
        process.env.TOOL_TIMEOUT_MS ?? "30000"
    );

    if (
        !Number.isSafeInteger(toolTimeoutMs) ||
        toolTimeoutMs <= 0 ||
        toolTimeoutMs > 2147483647
    ) {
        throw new Error("Invalid tool timeout");
    }

    // 2. Register approved tools
    const registry = new ToolRegistry();

    registry.register(new GetInvoiceBalanceTool());
    registry.register(new GetInvoiceStatusTool());
    registry.register(new CalculateGSTTool());

    // 3. Simulated authenticated context
    const context: ToolContext = {
        userId: "USER-001",
        tenantId: "ORG-001",
        permissions: ["invoice:read"]
    };

    // 4. Prepare Gemini tool definitions
    const tools = registry.getDefinitions().map(
        definition => ({
            type: "function" as const,
            ...definition
        })
    );

    // 5. Read the user question
    const question =
        process.argv.slice(2).join(" ").trim() ||
        "What is the balance and payment status of invoice INV-101?";

    console.log("Customer question:", question);

    // 6. Establish the overall workflow deadline
    const startTime = performance.now();

    function remainingTime(): number {

        const remaining = Math.floor(
            workflowTimeoutMs -
            (performance.now() - startTime)
        );

        if (remaining <= 0) {
            throw new Error("Agent workflow deadline exceeded");
        }

        return remaining;
    }

    function providerSignal(): AbortSignal {

        return AbortSignal.timeout(
            Math.min(
                providerTimeoutMs,
                remainingTime()
            )
        );
    }

    let totalToolCalls = 0;
    let iteration = 0;

    // 7. Start the first interaction
    let interaction = await ai.interactions.create({

        model,

        input: `
You are a financial assistant.

Use registered tools to retrieve financial information.

You may request multiple tools when required.

If a calculation depends on another tool,
first retrieve the required data.

All monetary fields ending in Cents
represent integer cents.

Use formatted monetary amounts when available.

Do not invent invoice information or tax rates.

Do not claim an operation succeeded
unless its tool result confirms success.

Customer question:
${question}
        `,

        tools

    }, {
        signal: providerSignal()
    });

    // 8. Begin the bounded agent execution loop
    while (true) {

        remainingTime();

        console.log(
            "\nInteraction status:",
            interaction.status
        );

        const calls = interaction.steps.filter(
            step => step.type === "function_call"
        );

        // 9. Check whether the model has finished
        if (
            interaction.status === "completed" &&
            calls.length === 0
        ) {

            if (
                totalToolCalls === 0 ||
                !interaction.output_text
            ) {
                throw new Error(
                    "No grounded tool-based answer received"
                );
            }

            console.log(
                "\nFinal answer:",
                interaction.output_text
            );

            console.log("\nAgent metrics:", {
                iterations: iteration,
                totalToolCalls,
                latencyMs: Math.round(
                    performance.now() - startTime
                )
            });

            return;
        }

        // 10. Validate the interaction state
        if (
            interaction.status !== "requires_action" ||
            calls.length === 0
        ) {
            throw new Error(
                "Unexpected or incomplete interaction"
            );
        }

        // 11. Enforce iteration and tool call limits
        if (iteration >= maxIterations) {
            throw new Error(
                "Maximum agent iterations exceeded"
            );
        }

        if (totalToolCalls + calls.length > maxToolCalls) {
            throw new Error(
                "Maximum tool calls exceeded"
            );
        }

        if (!interaction.id) {
            throw new Error("Missing interaction ID");
        }

        iteration++;

        console.log("\nAgent iteration:", iteration);

        console.log(
            "Function calls detected:",
            calls.length
        );

        const functionResults = [];

        // 12. Execute requested tools
        for (const call of calls) {

            console.log("Selected tool:", call.name);
            console.log("Arguments:", call.arguments);

            // Respect the remaining workflow deadline
            const executor = new ToolExecutor(
                registry,
                Math.min(
                    toolTimeoutMs,
                    remainingTime()
                )
            );

            totalToolCalls++;

            const result = await executor.execute(
                call.name,
                call.arguments,
                context
            );

            console.log("Tool result:", result);

            remainingTime();

            // Stop safely on failure
            if (!result.success) {

                throw new Error(
                    `Tool execution failed: ${result.error.code}`
                );
            }

            // 13. Prepare the function result
            functionResults.push({

                type: "function_result" as const,

                name: call.name,

                call_id: call.id,

                result: [
                    {
                        type: "text" as const,

                        text: JSON.stringify({
                            data: result.data,

                            instruction:
                                "Use the actual result. Do not invent or modify financial information. Monetary fields ending in Cents represent cents."
                        })
                    }
                ]
            });
        }

        // 14. Return results and allow further tool calls
        interaction = await ai.interactions.create({

            model,

            previous_interaction_id: interaction.id,

            input: functionResults,

            tools

        }, {
            signal: providerSignal()
        });

        // The loop repeats until completion or failure
    }
}

// 15. Handle unexpected errors
main().catch((error: unknown) => {

    console.error("Agent execution failed");

    if (error instanceof Error) {

        console.error("Error type:", error.name);
        console.error("Error message:", error.message);
    }

    process.exitCode = 1;
});
