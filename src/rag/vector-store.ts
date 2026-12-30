import type { PolicyDocument } from "../data/policies";
import type { EmbeddingProvider } from "../interfaces/embedding-provider.interface";
import { cosineSimilarity } from "./cosine-similarity";

interface StoredDocument extends PolicyDocument {
    embedding: number[];
}

export interface SearchResult extends PolicyDocument {
    score: number;
}

export class VectorStore {

    private documents: StoredDocument[] = [];

    constructor(
        private embeddingProvider: EmbeddingProvider
    ) {}

    async indexDocuments(
        documents: PolicyDocument[]
    ): Promise<void> {

        const indexedDocuments: StoredDocument[] = [];

        for (const document of documents) {

            const embedding =
                await this.embeddingProvider.embed(
                    document.content,
                    "document"
                );

            indexedDocuments.push({
                ...document,
                embedding
            });
        }

        this.documents = indexedDocuments;
    }

    async search(
        query: string,
        topK: number = 3,
        threshold: number = 0.5
    ): Promise<SearchResult[]> {

        if (!Number.isSafeInteger(topK) || topK <= 0) {
            throw new Error("Invalid Top-K value");
        }

        if (
            !Number.isFinite(threshold) ||
            threshold < -1 ||
            threshold > 1
        ) {
            throw new Error("Invalid similarity threshold");
        }

        const queryEmbedding =
            await this.embeddingProvider.embed(
                query,
                "query"
            );

        return this.documents
            .map(document => ({
                id: document.id,
                title: document.title,
                content: document.content,
                category: document.category,
                score: cosineSimilarity(
                    queryEmbedding,
                    document.embedding
                )
            }))
            .filter(result => result.score >= threshold)
            .sort((a, b) => b.score - a.score)
            .slice(0, topK);
    }
}