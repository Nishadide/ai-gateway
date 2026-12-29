	import { AIProvider } from "../interfaces/ai-provider.interface";
import { GeminiProvider } from "./gemini.provider";
import { MockProvider } from "./mock.provider";

export function createProvider(name: string): AIProvider {
    switch (name.toLowerCase()) {
        case "gemini":
            return new GeminiProvider();

        case "mock":
            return new MockProvider();

        default:
            throw new Error(`Unsupported provider: ${name}`);
    }
}