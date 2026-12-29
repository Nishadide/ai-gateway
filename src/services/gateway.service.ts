import type {
    AIProvider,
    AIResponse
} from "../interfaces/ai-provider.interface";

export class ProviderTimeoutError extends Error {
    constructor() {
        super("AI provider request timed out");
        this.name = "ProviderTimeoutError";
    }
}

export class AIGateway {

    constructor(
        private provider: AIProvider,
        private timeoutMs: number = 30000
    ) {
        if (
            !Number.isSafeInteger(timeoutMs) ||
            timeoutMs <= 0 ||
            timeoutMs > 2147483647
        ) {
            throw new Error("Invalid timeout configuration");
        }
    }

    async generate(prompt: string): Promise<AIResponse> {

        const controller = new AbortController();

        let timer: ReturnType<typeof setTimeout> | undefined;

        const timeoutPromise = new Promise<never>((_, reject) => {
            timer = setTimeout(() => {
                reject(new ProviderTimeoutError());
                controller.abort();
            }, this.timeoutMs);
        });

        try {
            return await Promise.race([
                this.provider.generate(prompt, controller.signal),
                timeoutPromise
            ]);
        } finally {
            if (timer !== undefined) {
                clearTimeout(timer);
            }
        }
    }
}