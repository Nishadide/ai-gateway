
import type {
    AgentProvider,
    AgentToolResult
} from "../interfaces/agent-provider.interface";

import type {
    ToolContext
} from "../interfaces/tool.interface";

import { ToolRegistry } from "../tools/tool.registry";
import { ToolExecutor } from "../tools/tool.executor";

export interface AgentConfig {
    maxIterations: number;
    maxToolCalls: number;
    workflowTimeoutMs: number;
    providerTimeoutMs: number;
    toolTimeoutMs: number;
}

export interface AgentResult {
    answer: string;
    toolResults: AgentToolResult[];
    metrics: {
        iterations: number;
        totalToolCalls: number;
        latencyMs: number;
    };
}

const defaultConfig: AgentConfig = {
    maxIterations: 5,
    maxToolCalls: 10,
    workflowTimeoutMs: 60000,
    providerTimeoutMs: 30000,
    toolTimeoutMs: 30000
};

export class AgentService {

    private readonly config: AgentConfig;

    constructor(
        private readonly provider: AgentProvider,
        private readonly registry: ToolRegistry,
        config: Partial<AgentConfig> = {}
    ) {

        this.config = {
            ...defaultConfig,
            ...config
        };

        for (const value of Object.values(this.config)) {

            if (
                !Number.isSafeInteger(value) ||
                value <= 0 ||
                value > 2147483647
            ) {
                throw new Error("Invalid agent configuration");
            }
        }
    }

    async ask(
        question: string,
        context: ToolContext
    ): Promise<AgentResult> {

        if (!question.trim()) {
            throw new Error("Invalid question");
        }

        const startTime = performance.now();

        let iteration = 0;
        let totalToolCalls = 0;

        const toolResults: AgentToolResult[] = [];

        const tools = this.registry.getDefinitions();

        // Calculate the remaining workflow deadline
        const remainingTime = (): number => {

            const remaining = Math.floor(
                this.config.workflowTimeoutMs -
                (performance.now() - startTime)
            );

            if (remaining <= 0) {
                throw new Error("Agent workflow deadline exceeded");
            }

            return remaining;
        };

        // Create a provider-specific cancellation signal
        const providerSignal = (): AbortSignal => {

            return AbortSignal.timeout(
                Math.min(
                    this.config.providerTimeoutMs,
                    remainingTime()
                )
            );
        };

        const prompt = `
You are a financial assistant.

Use approved tools to retrieve financial information.

Do not invent financial data or tax rates.

If a tool depends on another tool's result,
retrieve that result first.

Amounts ending in Cents are integer cents.

Use formatted monetary values when available.

Customer question:
${question}
        `;

        // Start the initial model interaction
        let response = await this.provider.start(
            prompt,
            tools,
            providerSignal()
        );

        // Agent execution loop
        while (true) {

            remainingTime();

            // Return the completed result
            if (
                response.status === "completed" &&
                response.toolCalls.length === 0
            ) {

                if (
                    !response.text.trim() ||
                    totalToolCalls === 0
                ) {
                    throw new Error(
                        "No grounded tool-based answer received"
                    );
                }

                return {
                    answer: response.text,

                    toolResults,

                    metrics: {
                        iterations: iteration,
                        totalToolCalls,
                        latencyMs: Math.round(
                            performance.now() - startTime
                        )
                    }
                };
            }

            // Validate provider response state
            if (
                response.status !== "requires_action" ||
                response.toolCalls.length === 0
            ) {
                throw new Error(
                    "Unexpected agent response state"
                );
            }

            // Protect against runaway execution
            if (iteration >= this.config.maxIterations) {
                throw new Error(
                    "Maximum agent iterations exceeded"
                );
            }

            if (
                totalToolCalls + response.toolCalls.length >
                this.config.maxToolCalls
            ) {
                throw new Error(
                    "Maximum tool calls exceeded"
                );
            }

            iteration++;

            const currentResults: AgentToolResult[] = [];

            // Execute each requested tool
            for (const call of response.toolCalls) {

                const executor = new ToolExecutor(
                    this.registry,

                    Math.min(
                        this.config.toolTimeoutMs,
                        remainingTime()
                    )
                );

                totalToolCalls++;

                const result = await executor.execute(
                    call.name,
                    call.arguments,
                    context
                );

                remainingTime();

                if (!result.success) {
                    throw new Error(
                        `Tool execution failed: ${result.error.code}`
                    );
                }

                const toolResult: AgentToolResult = {
                    callId: call.id,
                    name: call.name,
                    data: result.data
                };

                currentResults.push(toolResult);
                toolResults.push(toolResult);
            }

            // Continue through the provider abstraction
            response = await this.provider.resume(
                response.id,
                currentResults,
                tools,
                providerSignal()
            );
        }
    }
}
