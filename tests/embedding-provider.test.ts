import { describe, it, expect } from "vitest";
import { MockEmbeddingProvider } from "../src/providers/mock-embedding.provider";
import { cosineSimilarity } from "../src/rag/cosine-similarity";

describe("MockEmbeddingProvider", () => {

    const provider = new MockEmbeddingProvider();

    it("should generate a six-dimensional vector", async () => {
        const result = await provider.embed(
            "Office chair", "document"
        );

        expect(result).toHaveLength(6);
        expect(result).toEqual([1, 0, 0, 0, 0, 0]);
    });

    it("should produce similar vectors for related text", async () => {

        const document = await provider.embed(
            "Office equipment requires approval",
            "document"
        );

        const query = await provider.embed(
            "Can I purchase a chair?",
            "query"
        );

        expect(
            cosineSimilarity(document, query)
        ).toBeCloseTo(1);
    });

    it("should distinguish unrelated topics", async () => {

        const document = await provider.embed(
            "Office equipment", "document"
        );

        const query = await provider.embed(
            "Reset password", "query"
        );

        expect(
            cosineSimilarity(document, query)
        ).toBeCloseTo(0);
    });

    it("should handle unrecognised topics", async () => {

        const result = await provider.embed(
            "How is the weather?", "query"
        );

        expect(result).toEqual([0, 0, 0, 0, 0, 1]);
    });

    it("should recognise plural payment terms", async () => {

    const result = await provider.embed(
        "Invoices above $5000 require approval",
        "document"
    );

    expect(result).toEqual([0, 0, 0, 1, 0, 0]);
});
});