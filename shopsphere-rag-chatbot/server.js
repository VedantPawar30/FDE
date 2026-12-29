
import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { answerCustomerQuery } from "./src/services/rag.js";
import { streamCustomerQuery } from "./src/services/rag.js";

// Resolve current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express
const app = express();

const PORT = process.env.PORT;

// Middleware
app.use(express.json({ limit: "10kb" }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Health check endpoint
app.get("/api/health", (req, res) => {

    res.json({
        status: "OK",
        message: "ShopSphere RAG server is running."
    });

});

// Customer chat endpoint
app.post("/api/chat", async (req, res) => {

    try {

        // Extract customer message
        const { message } = req.body ?? {};

        // Validate input
        if (typeof message !== "string" || !message.trim()) {

            return res.status(400).json({
                error: "Please enter a valid message."
            });

        }

        if (message.length > 1000) {

            return res.status(400).json({
                error: "Message cannot exceed 1000 characters."
            });

        }

        console.log("\nNew customer message:", message);

        // Execute complete RAG pipeline
        const result = await answerCustomerQuery(message.trim());

        // Send response to frontend
        return res.json({

            success: true,

            answer: result.answer,

            sources: result.sources

        });

    } catch (error) {

        console.error("Chat API error:", error);

        return res.status(500).json({

            success: false,

            error: "Sorry, something went wrong. Please try again."

        });

    }

});


app.post("/api/chat/stream", async (req, res) => {

    try {

        const { message } = req.body ?? {};

        // Validate customer input
        if (typeof message !== "string" || !message.trim()) {

            return res.status(400).json({
                error: "Please enter a valid message."
            });

        }

        if (message.length > 1000) {

            return res.status(400).json({
                error: "Message cannot exceed 1000 characters."
            });

        }

        // Configure Server-Sent Events
        res.setHeader(
            "Content-Type",
            "text/event-stream; charset=utf-8"
        );

        res.setHeader(
            "Cache-Control",
            "no-cache, no-transform"
        );

        res.setHeader("Connection", "keep-alive");

        res.setHeader("X-Accel-Buffering", "no");

        res.flushHeaders();

        // Helper function to send SSE events
        function sendEvent(event, data) {

            if (res.destroyed) return;

            res.write(`event: ${event}\n`);
            res.write(`data: ${JSON.stringify(data)}\n\n`);

        }

        const abortController = new AbortController();

        // Stop the upstream generation if the client disconnects
        res.on("close", () => {

            if (!res.writableEnded) {
                abortController.abort();
            }

        });

        console.log("\nStreaming customer query:", message);

        // Initial status
        sendEvent("status", {
            message: "Searching ShopSphere policies..."
        });

        // Execute streaming RAG pipeline
        for await (
            const result of streamCustomerQuery(
                message.trim(),
                abortController.signal
            )
        ) {

            if (res.destroyed) {
                break;
            }

            if (result.type === "sources") {

                sendEvent("sources", {
                    sources: result.sources
                });

                sendEvent("status", {
                    message: "Generating response..."
                });

            }

            else if (result.type === "token") {

                sendEvent("token", {
                    token: result.token
                });

            }

        }

        // Tell frontend generation is complete
        if (!res.destroyed) {

            sendEvent("done", {
                message: "Response completed"
            });

            res.end();

        }

    } catch (error) {

        console.error("Streaming API error:", error);

        if (res.headersSent) {

            if (!res.destroyed) {

                const message = error.name === "AbortError"
                    ? "Generation was cancelled."
                    : "Unable to generate a response. Please try again.";

                sendEvent("error", { message });

                res.end();

            }

        } else {

            res.status(500).json({
                error: "Something went wrong."
            });

        }

    }

});


// Handle malformed JSON requests
app.use((error, req, res, next) => {

    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {

        return res.status(400).json({
            error: "Invalid JSON request body."
        });

    }

    console.error("Server error:", error);

    return res.status(500).json({
        error: "Internal server error."
    });

});

// Start server
app.listen(PORT, () => {

    console.log("\n================================");
    console.log("SHOPSPHERE RAG SERVER");
    console.log("================================");

    console.log(`Server running at http://localhost:${PORT}`);

});
