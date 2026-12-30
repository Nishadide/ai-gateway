import { describe, it, expect, vi } from "vitest";
import { RAGService } from "../src/rag/rag.service";
import { VectorStore } from "../src/rag/vector-store";
import { MockEmbeddingProvider } from "../src/providers/mock-embedding.provider";
import { AIGateway } from "../src/services/gateway.service";
import type { AIProvider } from "../src/interfaces/ai-provider.interface";
import { policies } from "../src/data/policies";

describe("RAGService", () => {

    it("should generate an answer using retrieved context", async () => {

        const store = new VectorStore(
            new MockEmbeddingProvider()
        );

        await store.indexDocuments(policies);

        const provider: AIProvider = {
            generate: vi.fn().mockResolvedValue({
                provider: "mock",
                model: "mock-model-v1",
                text: "Manager approval is required.",
                latencyMs: 0
            })
        };

        const gateway = new AIGateway(provider);
        const rag = new RAGService(store, gateway);

        const result = await rag.ask(
            "Can I purchase a $250 office chair?"
        );

        expect(result.answer).toBe(
            "Manager approval is required."
        );

        expect(result.sources).toHaveLength(1);

        expect(result.sources[0].id).toBe("DOC-001");

        expect(provider.generate).toHaveBeenCalledWith(
            expect.stringContaining(
                policies[0].content
            ),
            expect.any(AbortSignal)
        );

        expect(provider.generate).toHaveBeenCalledTimes(1);
    });

    it("should avoid AI calls when no relevant context exists", async () => {

        const store = new VectorStore(
            new MockEmbeddingProvider()
        );

        await store.indexDocuments(policies);

        const provider: AIProvider = {
            generate: vi.fn()
        };

        const gateway = new AIGateway(provider);
        const rag = new RAGService(store, gateway);

        const result = await rag.ask(
            "How is the weather?"
        );

        expect(result.sources).toEqual([]);

        expect(result.answer).toBe(
            "Insufficient information in the knowledge base."
        );

        expect(provider.generate).not.toHaveBeenCalled();
    });

    it("should propagate provider failures", async () => {

        const store = new VectorStore(
            new MockEmbeddingProvider()
        );

        await store.indexDocuments(policies);

        const provider: AIProvider = {
            generate: vi.fn().mockRejectedValue(
                new Error("Provider unavailable")
            )
        };

        const gateway = new AIGateway(provider);
        const rag = new RAGService(store, gateway);

        await expect(
            rag.ask("Office equipment")
        ).rejects.toThrow("Provider unavailable");
    });

});