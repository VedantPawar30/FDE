
import "dotenv/config";

import express from "express";


import {
    runTaskAssistant,
    closeAgent
} from "./agent.js";





// ===========================================
// 1. CREATE EXPRESS APPLICATION
// ===========================================

const app = express();

app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT;



// ===========================================
// 2. HEALTH CHECK ROUTE
// ===========================================

app.get("/health", (req, res) => {

    res.json({
        success: true,
        message: "Task Client is running"
    });

});


// ===========================================
// 3. CHAT API
// ===========================================

app.post("/chat", async (req, res) => {

    try {

        const { message } = req.body;
        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                error: "Please provide a valid message"
            });
        }


        const reply = await runTaskAssistant(message);

        res.json({
            success: true,
            reply
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            error: "Something went wrong"
        });

    }

});


// ===========================================
// 4. START EXPRESS SERVER
// ===========================================

const httpServer = app.listen(PORT, "127.0.0.1", () => {

    console.log(`\nTask Client running at http://127.0.0.1:${PORT}`);

    console.log("Chat endpoint: POST /chat");

});


// ===========================================
// 5. GRACEFUL SHUTDOWN
// ===========================================

async function shutdown() {

    console.log("\nShutting down Task Client...");

    httpServer.close(async () => {

        try {

           await closeAgent();

        } catch (error) {

            console.error("MCP disconnect error:", error.message);

        }

        process.exit(0);

    });

}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
