import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

import type {
    EmbeddingProvider,
    EmbeddingPurpose
} from "../interfaces/embedding-provider.interface";

export class GeminiEmbeddingProvider
    implements EmbeddingProvider {

    private ai: GoogleGenAI;
    private model: string;

    constructor() {

        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("Missing Gemini API key");
        }

        this.ai = new GoogleGenAI({ apiKey });

        this.model =
            process.env.GEMINI_EMBEDDING_MODEL ||
            "gemini-embedding-001";
    }

    async embed(
        text: string,
        purpose: EmbeddingPurpose
    ): Promise<number[]> {

        const response = await this.ai.models.embedContent({
            model: this.model,
            contents: text,
            config: {
                taskType: purpose === "document"
                    ? "RETRIEVAL_DOCUMENT"
                    : "RETRIEVAL_QUERY",
                abortSignal: AbortSignal.timeout(30000)
            }
        });

        const embedding =
            response.embeddings?.[0]?.values;

        if (
            !embedding ||
            embedding.length === 0 ||
            !embedding.every(Number.isFinite)
        ) {
            throw new Error("Invalid embedding response");
        }

        return embedding;
    }
}