import { ToolRegistry } from "./tool.registry";

import type {
    Tool,
    ToolContext
} from "../interfaces/tool.interface";

export type ToolExecutionResult =
    | {
        success: true;
        tool: string;
        data: unknown;
        latencyMs: number;
    }
    | {
        success: false;
        tool: string;
        error: {
            code: string;
            message: string;
        };
        latencyMs: number;
    };

class ToolTimeoutError extends Error {}

export class ToolExecutor {

    constructor(
        private readonly registry: ToolRegistry,
        private readonly timeoutMs: number = 30000
    ) {

        if (
            !Number.isSafeInteger(timeoutMs) ||
            timeoutMs <= 0 ||
            timeoutMs > 2147483647
        ) {
            throw new Error(
                "Invalid tool timeout configuration"
            );
        }
    }

    async execute(
        name: string,
        args: unknown,
        context: ToolContext
    ): Promise<ToolExecutionResult> {

        const start = Date.now();

        let tool: Tool;

        // 1. Resolve the approved tool
        try {
            tool = this.registry.get(name);
        } catch {
            return {
                success: false,
                tool: name,
                error: {
                    code: "UNKNOWN_TOOL",
                    message: "Requested tool is unavailable"
                },
                latencyMs: Date.now() - start
            };
        }

        // 2. Create cancellation controller
        const controller = new AbortController();

        let timer: ReturnType<typeof setTimeout> | undefined;

        try {

            // 3. Create timeout promise
            const timeoutPromise = new Promise<never>(
                (_resolve, reject) => {

                    timer = setTimeout(() => {

                        reject(new ToolTimeoutError());

                        controller.abort();

                    }, this.timeoutMs);
                }
            );

            // 4. Execute the tool
            const data = await Promise.race([
                timeoutPromise,
                tool.execute(
                    args,
                    context,
                    controller.signal
                )
            ]);

            return {
                success: true,
                tool: name,
                data,
                latencyMs: Date.now() - start
            };

        } catch (error) {

            // 5. Separate timeout from other failures
            const timedOut =
                error instanceof ToolTimeoutError;

            return {
                success: false,
                tool: name,
                error: {
                    code: timedOut
                        ? "TOOL_TIMEOUT"
                        : "TOOL_EXECUTION_FAILED",

                    message: timedOut
                        ? "Tool execution timed out"
                        : "Unable to execute requested tool"
                },
                latencyMs: Date.now() - start
            };

        } finally {

            // 6. Always release the timer
            if (timer !== undefined) {
                clearTimeout(timer);
            }
        }
    }
}