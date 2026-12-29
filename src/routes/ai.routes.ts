import "dotenv/config";
import { Router } from "express";
import {
    AIGateway,
    ProviderTimeoutError
} from "../services/gateway.service";

import { createProvider } from "../providers/provider.factory";

const router = Router();

const providerName = process.env.AI_PROVIDER || "mock";

const timeoutMs = Number(
    process.env.AI_TIMEOUT_MS ?? "30000"
);

const provider = createProvider(providerName);
const gateway = new AIGateway(provider, timeoutMs);

router.post("/generate", async (req, res) => {

    const { prompt } = req.body ?? {};

    if (
        typeof prompt !== "string" ||
        !prompt.trim() ||
        prompt.length > 10000
    ) {
        return res.status(400).json({
            error: "Invalid prompt"
        });
    }

    try {
        const result = await gateway.generate(prompt);

        return res.status(200).json(result);

    } catch (error) {

        if (error instanceof ProviderTimeoutError) {
            return res.status(504).json({
                error: "AI provider request timed out"
            });
        }

        console.error("AI provider request failed");

        return res.status(502).json({
            error: "AI provider request failed"
        });
    }
});

export default router;