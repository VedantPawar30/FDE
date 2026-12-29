
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { embedTexts, embedText } from "../services/embedding.js";

// Resolve project paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "../..");

const inputPath = path.join(
    rootDir,
    "data",
    "chunks.json"
);

const outputPath = path.join(
    rootDir,
    "data",
    "embedded-chunks.json"
);

const BATCH_SIZE = 8;

async function generateEmbeddings() {

    try {

        // Step 1: Read existing chunks
        const chunks = JSON.parse(
            fs.readFileSync(inputPath, "utf-8")
        );

        if (!Array.isArray(chunks) || chunks.length === 0) {
            throw new Error("No valid chunks found.");
        }

        console.log(`Total chunks: ${chunks.length}`);

        const embeddedChunks = [];

        // Step 2: Process chunks in batches
        for (
            let start = 0;
            start < chunks.length;
            start += BATCH_SIZE
        ) {

            const batch = chunks.slice(
                start,
                start + BATCH_SIZE
            );

            // Extract text from current batch
            const texts = batch.map(chunk => chunk.text);

            // Generate embeddings
            const embeddings = await embedTexts(texts);

            // Combine original chunk data with embeddings
            batch.forEach((chunk, index) => {

                embeddedChunks.push({
                    ...chunk,
                    embedding: embeddings[index]
                });

            });

            console.log(
                `Embedded ${embeddedChunks.length}/${chunks.length} chunks`
            );

        }

        // Step 3: Save embedded chunks
        fs.writeFileSync(
            outputPath,
            JSON.stringify(embeddedChunks, null, 2)
        );

        // Step 4: Test with a customer query
        const sampleQuery = "How many days do I have to return a product?";

        const queryEmbedding = await embedText(sampleQuery);

        console.log("\nSample query:", sampleQuery);

        console.log(
            "Query embedding dimensions:",
            queryEmbedding.length
        );

        console.log(
            "First 5 vector values:",
            queryEmbedding.slice(0, 5)
        );

        console.log("\n-------------------------------");
        console.log("EMBEDDING GENERATION COMPLETED");
        console.log("-------------------------------");

        console.log(`Total embedded chunks: ${embeddedChunks.length}`);
        console.log(`Embedding dimensions: ${embeddedChunks[0].embedding.length}`);
        console.log(`Saved to: ${outputPath}`);

    } catch (error) {

        console.error(
            "Embedding generation failed:",
            error
        );

        process.exitCode = 1;

    }

}

generateEmbeddings();
