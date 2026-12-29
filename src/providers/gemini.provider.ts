import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import {
    AIProvider,
    AIResponse
} from "../interfaces/ai-provider.interface";

export class GeminiProvider implements AIProvider {
    private ai: GoogleGenAI;
    private model: string;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        const model = process.env.GEMINI_MODEL;

        if (!apiKey || !model) {
            throw new Error("Missing Gemini configuration");
        }

        this.ai = new GoogleGenAI({ apiKey });
        this.model = model;
    }

    async generate(
    prompt: string,
    signal?: AbortSignal
): Promise<AIResponse> {
        const startTime = performance.now();

        const response = await this.ai.interactions.create(
    {
        model: this.model,
        input: prompt
    },
    {
        signal
    }
);

        return {
            provider: "gemini",
            model: this.model,
            text: response.output_text ?? "",
            inputTokens: response.usage?.total_input_tokens,
            outputTokens: response.usage?.total_output_tokens,
            totalTokens: response.usage?.total_tokens,
            latencyMs: Math.round(performance.now() - startTime)
        };
    }
}