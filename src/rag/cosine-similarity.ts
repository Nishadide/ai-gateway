export function cosineSimilarity(
    a: number[],
    b: number[]
): number {

    if (a.length !== b.length || a.length === 0) {
        throw new Error("Invalid vector dimensions");
    }

    const dotProduct = a.reduce(
        (sum, value, index) => sum + value * b[index],
        0
    );

    const magnitudeA = Math.sqrt(
        a.reduce((sum, value) => sum + value ** 2, 0)
    );

    const magnitudeB = Math.sqrt(
        b.reduce((sum, value) => sum + value ** 2, 0)
    );

    if (magnitudeA === 0 || magnitudeB === 0) {
        throw new Error("Zero-magnitude vector");
    }

    return dotProduct / (magnitudeA * magnitudeB);
}