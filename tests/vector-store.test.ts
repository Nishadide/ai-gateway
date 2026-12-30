import { describe, it, expect, vi } from "vitest";
import { VectorStore } from "../src/rag/vector-store";
import { MockEmbeddingProvider } from "../src/providers/mock-embedding.provider";
import { policies } from "../src/data/policies";

describe("VectorStore", () => {

    it("should retrieve the relevant expense policy", async () => {

        const store = new VectorStore(
            new MockEmbeddingProvider()
        );

        await store.indexDocuments(policies);

        const results = await store.search(
            "Can I purchase an office chair?"
        );

        expect(results).toHaveLength(1);
        expect(results[0].id).toBe("DOC-001");
        expect(results[0].score).toBeCloseTo(1);
    });

    it("should respect Top-K", async () => {

        const store = new VectorStore(
            new MockEmbeddingProvider()
        );

        await store.indexDocuments(policies);

        const results = await store.search(
            "Travel and invoice",
            1,
            0.5
        );

        expect(results).toHaveLength(1);
    });

    it("should apply the similarity threshold", async () => {

        const store = new VectorStore(
            new MockEmbeddingProvider()
        );

        await store.indexDocuments(policies);

        const results = await store.search(
            "Travel and invoice",
            3,
            0.9
        );

        expect(results).toHaveLength(0);
    });

    it("should return no results for unrelated topics", async () => {

        const store = new VectorStore(
            new MockEmbeddingProvider()
        );

        await store.indexDocuments(policies);

        const results = await store.search(
            "How is the weather?"
        );

        expect(results).toEqual([]);
    });

    it("should reuse stored document embeddings", async () => {

        const provider = new MockEmbeddingProvider();

        const spy = vi.spyOn(provider, "embed");

        const store = new VectorStore(provider);

        await store.indexDocuments(policies);

        expect(spy).toHaveBeenCalledTimes(5);

        await store.search("Office chair");
        await store.search("Hotel");

        expect(spy).toHaveBeenCalledTimes(7);

        expect(spy).toHaveBeenLastCalledWith(
            "Hotel",
            "query"
        );
    });

});