
import { Router } from "express";
import { generateResponse } from "../services/gemini.service";

const router = Router();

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
        const result = await generateResponse(prompt);

        return res.status(200).json(result);

    } catch {
        return res.status(502).json({
            error: "AI provider request failed"
        });
    }
});

export default router;
