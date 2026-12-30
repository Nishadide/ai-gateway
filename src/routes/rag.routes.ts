import "dotenv/config";
import { Router } from "express";
import { policies } from "../data/policies";
import { MockEmbeddingProvider } from "../providers/mock-embedding.provider";
import { VectorStore } from "../rag/vector-store";
import { RAGService } from "../rag/rag.service";
import { createProvider } from "../providers/provider.factory";
import {
    AIGateway,
    ProviderTimeoutError
} from "../services/gateway.service";
import { GeminiEmbeddingProvider } from "../providers/gemini-embedding.provider";

export async function createRagRouter() {

    const router = Router();

    // Initialise the embedding provider
    const embeddingProviderName =
    process.env.EMBEDDING_PROVIDER || "mock";

if (
    embeddingProviderName !== "mock" &&
    embeddingProviderName !== "gemini"
) {
    throw new Error("Unsupported embedding provider");
}

const embeddingProvider =
    embeddingProviderName === "gemini"
        ? new GeminiEmbeddingProvider()
        : new MockEmbeddingProvider();

    // Initialise the vector store
    const vectorStore = new VectorStore(embeddingProvider);

    // Generate document embeddings once at startup
    await vectorStore.indexDocuments(policies);

    // Reuse our existing provider architecture
    const provider = createProvider(
        process.env.AI_PROVIDER || "mock"
    );

    const timeoutMs = Number(
        process.env.AI_TIMEOUT_MS ?? "30000"
    );

    const gateway = new AIGateway(provider, timeoutMs);

    const topK = Number(
    process.env.RAG_TOP_K ?? "3"
);

const threshold = Number(
    process.env.RAG_SIMILARITY_THRESHOLD ?? "0.5"
);

const ragService = new RAGService(
    vectorStore,
    gateway,
    topK,
    threshold
);

    router.post("/ask", async (req, res) => {

        const { question } = req.body ?? {};

        if (
            typeof question !== "string" ||
            !question.trim() ||
            question.length > 10000
        ) {
            return res.status(400).json({
                error: "Invalid question"
            });
        }

        try {

            const result = await ragService.ask(question);

            return res.status(200).json(result);

        } catch (error) {

            if (error instanceof ProviderTimeoutError) {
                return res.status(504).json({
                    error: "AI provider request timed out"
                });
            }

            console.error("RAG request failed");

            return res.status(502).json({
                error: "RAG request failed"
            });
        }
    });

    return router;
}