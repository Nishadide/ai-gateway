import {
    AIProvider,
    AIResponse
} from "../interfaces/ai-provider.interface";

export class AIGateway {
    constructor(private provider: AIProvider) {}

    async generate(prompt: string): Promise<AIResponse> {
        return this.provider.generate(prompt);
    }
}