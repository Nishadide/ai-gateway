import "dotenv/config";
import express from "express";
import aiRoutes from "./routes/ai.routes";
import { createRagRouter } from "./routes/rag.routes";
import { createAgentRouter } from "./routes/agent.routes";

const PORT = 3000;

async function startServer() {

    const app = express();

    app.use(express.json({ limit: "64kb" }));

    // Existing AI endpoint
    app.use("/api", aiRoutes);

    // Initialise and register RAG endpoint
    const ragRoutes = await createRagRouter();

    app.use("/api/rag", ragRoutes);

    app.get("/health", (req, res) => {
        res.json({
            status: "healthy"
        });
    });

    app.use("/api/agent", createAgentRouter());

    app.listen(PORT, "127.0.0.1", () => {
        console.log(
            `AI Gateway running at http://localhost:${PORT}`
        );
        console.log("RAG knowledge base initialised");
    });
}

startServer().catch(() => {
    console.error("Failed to initialise server");
    process.exitCode = 1;
});