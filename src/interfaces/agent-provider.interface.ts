import type { ToolDefinition } from "./tool.interface";

export interface AgentToolCall {
    id: string;
    name: string;
    arguments: unknown;
}

export interface AgentToolResult {
    callId: string;
    name: string;
    data: unknown;
}

export interface AgentResponse {
    id: string;
    status: string;
    text: string;
    toolCalls: AgentToolCall[];
}

export interface AgentProvider {

    start(
        prompt: string,
        tools: ToolDefinition[],
        signal: AbortSignal
    ): Promise<AgentResponse>;

    resume(
        interactionId: string,
        results: AgentToolResult[],
        tools: ToolDefinition[],
        signal: AbortSignal
    ): Promise<AgentResponse>;
}