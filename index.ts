
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function main() {
    const model = process.env.GEMINI_MODEL;

    if (!model || !process.env.GEMINI_API_KEY) {
        throw new Error("Missing Gemini configuration");
    }

    const startTime = performance.now();

    const response = await ai.interactions.create({
    model,
    input: "Explain what an AI gateway is in two sentences."
});

    console.log({
        text: response.output_text,
        inputTokens: response.usage?.total_input_tokens,
        outputTokens: response.usage?.total_output_tokens,
        totalTokens: response.usage?.total_tokens,
        latencyMs: Math.round(
            performance.now() - startTime
        )
    });
}

main().catch(console.error);
