export interface ToolContext {
    userId: string;
    tenantId: string;
    permissions: readonly string[];
}

export interface ToolDefinition {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
}

export interface Tool {
    readonly definition: ToolDefinition;

    execute(
        args: unknown,
        context: ToolContext,
        signal?: AbortSignal
    ): Promise<unknown>;
}