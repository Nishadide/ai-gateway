import type {
    EmbeddingProvider,
    EmbeddingPurpose
} from "../interfaces/embedding-provider.interface";

export class MockEmbeddingProvider
    implements EmbeddingProvider {

    private readonly categories: string[][] = [
        ["office", "equipment", "chair", "expense", "purchase"],
        ["travel", "accommodation", "hotel", "trip"],
        ["leave", "holiday", "vacation"],
        ["invoice", "invoices", "payment", "payments", "bill", "bills"],
        ["password", "security", "compromised"]
    ];

    async embed(
        text: string,
        _purpose: EmbeddingPurpose
    ): Promise<number[]> {

        const words: string[] = text.toLowerCase()
    .match(/[a-z]+/g) ?? [];

        const vector = this.categories.map(category =>
            category.some(word => words.includes(word))
                ? 1
                : 0
        );

        const unknown = vector.every(value => value === 0)
            ? 1
            : 0;

        return [...vector, unknown];
    }
}