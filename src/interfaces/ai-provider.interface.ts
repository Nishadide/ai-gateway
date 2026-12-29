export interface AIResponse {
    provider: string;
    model: string;
    text: string;
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
    latencyMs: number;
}

export interface AIProvider {
    generate(
        prompt: string,
        signal?: AbortSignal
    ): Promise<AIResponse>;
}