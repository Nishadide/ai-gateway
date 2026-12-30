import { describe, it, expect } from "vitest";
import { cosineSimilarity } from "../src/rag/cosine-similarity";

describe("cosineSimilarity", () => {

    it("should return 1 for identical vectors", () => {
        expect(
            cosineSimilarity([1, 0], [1, 0])
        ).toBeCloseTo(1);
    });

    it("should return 0 for perpendicular vectors", () => {
        expect(
            cosineSimilarity([1, 0], [0, 1])
        ).toBeCloseTo(0);
    });

    it("should return -1 for opposite vectors", () => {
        expect(
            cosineSimilarity([1, 0], [-1, 0])
        ).toBeCloseTo(-1);
    });

    it("should reject different vector dimensions", () => {
        expect(() =>
            cosineSimilarity([1, 0], [1, 0, 1])
        ).toThrow("Invalid vector dimensions");
    });

    it("should reject zero-magnitude vectors", () => {
        expect(() =>
            cosineSimilarity([0, 0], [1, 0])
        ).toThrow("Zero-magnitude vector");
    });

});