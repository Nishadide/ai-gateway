export type EmbeddingPurpose = "document" | "query";

export interface EmbeddingProvider {
    embed(
        text: string,
        purpose: EmbeddingPurpose
    ): Promise<number[]>;
}