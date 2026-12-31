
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

    // 1. Load environment configuration
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL;

    if (!apiKey || !model) {
        throw new Error("Missing Gemini configuration");
    }

    const ai = new GoogleGenAI({ apiKey });

    // 2. Register approved tools
    const registry = new ToolRegistry();

    registry.register(new GetInvoiceBalanceTool());
    registry.register(new GetInvoiceStatusTool());
    registry.register(new CalculateGSTTool());

    // 3. Create the tool executor
    const executor = new ToolExecutor(
        registry,
        Number(process.env.TOOL_TIMEOUT_MS ?? "30000")
    );

    // 4. Simulated authenticated user context
    const context: ToolContext = {
        userId: "USER-001",
        tenantId: "ORG-001",
        permissions: ["invoice:read"]
    };

    // 5. Convert registered definitions to Gemini format
    const tools = registry.getDefinitions().map(
        definition => ({
            type: "function" as const,
            ...definition
        })
    );

    // 6. Accept a natural language question
    const question =
        process.argv.slice(2).join(" ").trim() ||
        "What is the outstanding balance of invoice INV-101?";

    console.log("Customer question:", question);

    console.log(
        "Registered tools:",
        tools.map(tool => tool.name)
    );

    // 7. Ask Gemini to select an appropriate tool
    const interaction = await ai.interactions.create({
        model,

        input: `
You are a financial assistant.

Use the appropriate available tool to answer
the customer's question.

Do not invent financial information.

Monetary arguments ending in Cents must be
expressed in integer cents, not dollars.

If a required argument is missing, do not invent it.

Customer question:
${question}
        `,

        tools

    }, {
        signal: AbortSignal.timeout(30000)
    });

    // 8. Inspect the initial interaction
    console.log(
        "Initial interaction status:",
        interaction.status
    );

    console.log(
        "Interaction step types:",
        interaction.steps.map(step => step.type)
    );

  // 9. Identify structured function calls
const calls = interaction.steps.filter(
    step => step.type === "function_call"
);

console.log("Function calls detected:", calls.length);

if (
    interaction.status !== "requires_action" ||
    calls.length === 0
) {
    throw new Error("No executable function calls received");
}

// Limit resource consumption
if (calls.length > 5) {
    throw new Error("Maximum tool call limit exceeded");
}

if (!interaction.id) {
    throw new Error("Missing interaction ID");
}

// 10. Execute every requested tool
const functionResults = [];

for (const call of calls) {

    console.log("Selected tool:", call.name);
    console.log("Tool arguments:", call.arguments);

    const result = await executor.execute(
        call.name,
        call.arguments,
        context
    );

    console.log("Tool result:", result);

    // Stop safely if any tool fails
    if (!result.success) {
        console.log(
            "Unable to complete the requested operation."
        );
        return;
    }

    // Associate each result with its function call ID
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
                        "Use the actual tool result. Monetary fields ending in Cents represent cents. Use formatted amounts when available. Do not invent financial data."
                })
            }
        ]
    });
}

// 11. Return all successful results to Gemini
const finalResponse = await ai.interactions.create({

    model,

    previous_interaction_id: interaction.id,

    input: functionResults

}, {
    signal: AbortSignal.timeout(30000)
});

// 12. Validate the final response
console.log(
    "Final interaction status:",
    finalResponse.status
);

if (
    finalResponse.status !== "completed" ||
    !finalResponse.output_text
) {
    throw new Error(
        "Gemini did not return a complete final answer"
    );
}

// 13. Display the final answer
console.log(
    "Final answer:",
    finalResponse.output_text
);

    // 14. Display the final response
    console.log(
        "Final answer:",
        finalResponse.output_text
    );
}

// 15. Handle unexpected errors
main().catch((error: unknown) => {

    console.error("Tool calling demo failed");

    if (error instanceof Error) {

        console.error("Error type:", error.name);

        console.error(
            "Error message:",
            error.message
        );
    }

    process.exitCode = 1;
});
