
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL;

if (!apiKey || !model) {
    throw new Error("Missing Gemini configuration");
}

const ai = new GoogleGenAI({ apiKey });

export async function generateResponse(prompt: string) {
    const startTime = performance.now();

    const response = await ai.interactions.create({
        model: model!,
        input: prompt
    });

    return {
        provider: "gemini",
        model,
        text: response.output_text,
        inputTokens: response.usage?.total_input_tokens,
        outputTokens: response.usage?.total_output_tokens,
        totalTokens: response.usage?.total_tokens,
        latencyMs: Math.round(
            performance.now() - startTime
        )
    };
}
