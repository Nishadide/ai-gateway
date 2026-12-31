
import { GoogleGenAI } from "@google/genai";

import type {
    AgentProvider,
    AgentResponse,
    AgentToolResult
} from "../interfaces/agent-provider.interface";

import type {
    ToolDefinition
} from "../interfaces/tool.interface";

export class GeminiAgentProvider implements AgentProvider {

    private readonly ai: GoogleGenAI;

    constructor(
        apiKey: string,
        private readonly model: string
    ) {

        if (!apiKey || !model) {
            throw new Error("Missing Gemini configuration");
        }

        this.ai = new GoogleGenAI({ apiKey });
    }

    async start(
        prompt: string,
        tools: ToolDefinition[],
        signal: AbortSignal
    ): Promise<AgentResponse> {

        return this.request(
            prompt,
            tools,
            signal
        );
    }

    async resume(
        interactionId: string,
        results: AgentToolResult[],
        tools: ToolDefinition[],
        signal: AbortSignal
    ): Promise<AgentResponse> {

        return this.request(
            results,
            tools,
            signal,
            interactionId
        );
    }

    private async request(
        message: string | AgentToolResult[],
        definitions: ToolDefinition[],
        signal: AbortSignal,
        interactionId?: string
    ): Promise<AgentResponse> {

        // Convert common tool definitions to Gemini format
        const tools = definitions.map(definition => ({
            type: "function" as const,
            ...definition
        }));

        const input =
            typeof message === "string"
                ? message
                : message.map(result => ({

                    type: "function_result" as const,

                    name: result.name,

                    call_id: result.callId,

                    result: [
                        {
                            type: "text" as const,

                            text: JSON.stringify({
                                data: result.data,
                                instruction:
                                    "Use actual tool results. Fields ending in Cents represent cents. Use formatted amounts when available. Do not invent financial information."
                            })
                        }
                    ]
                }));

        // Execute Gemini interaction
        const interaction = await this.ai.interactions.create({

            model: this.model,

            input,

            tools,

            ...(interactionId
                ? { previous_interaction_id: interactionId }
                : {})

        }, {
            signal
        });

        // Validate and normalise the provider response
        if (!interaction.id) {
            throw new Error("Missing interaction ID");
        }

        const toolCalls = interaction.steps

            .filter(step => step.type === "function_call")

            .map(step => {

                if (!step.id || !step.name) {
                    throw new Error("Invalid function call");
                }

                return {
                    id: step.id,
                    name: step.name,
                    arguments: step.arguments
                };
            });

        return {
            id: interaction.id,
            status: interaction.status,
            text: interaction.output_text ?? "",
            toolCalls
        };
    }
}
