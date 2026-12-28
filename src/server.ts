
import express from "express";
import aiRoutes from "./routes/ai.routes";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "64kb" }));

app.use("/api", aiRoutes);

app.get("/health", (req, res) => {
    res.json({
        status: "healthy"
    });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log(
        `AI Gateway running at http://localhost:${PORT}`
    );
});
