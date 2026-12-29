import type {
    AIProvider,
    AIResponse
} from "../interfaces/ai-provider.interface";

export class MockProvider implements AIProvider {

    async generate(
        prompt: string,
        signal?: AbortSignal
    ): Promise<AIResponse> {

        signal?.throwIfAborted();

        const startTime = performance.now();

        return {
            provider: "mock",
            model: "mock-model-v1",
            text: `Mock response for: ${prompt}`,
            latencyMs: Math.round(performance.now() - startTime)
        };
    }
}