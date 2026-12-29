
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { getPineconeIndex } from "../services/pinecone.js";

// Resolve project paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, "../..");

const inputPath = path.join(
    rootDir,
    "data",
    "embedded-chunks.json"
);

const BATCH_SIZE = 100;

async function uploadVectors() {

    try {

        // Step 1: Read embedded chunks
        const chunks = JSON.parse(
            fs.readFileSync(inputPath, "utf-8")
        );

        if (!Array.isArray(chunks) || chunks.length === 0) {
            throw new Error("No embedded chunks found.");
        }

        console.log(`Total vectors to upload: ${chunks.length}`);

        // Step 2: Get Pinecone index
        const index = await getPineconeIndex();

        // Step 3: Process vectors in batches
        for (
            let start = 0;
            start < chunks.length;
            start += BATCH_SIZE
        ) {

            const batch = chunks.slice(
                start,
                start + BATCH_SIZE
            );

            // Convert chunks into Pinecone records
            const records = batch.map(chunk => {

                if (
                    !Array.isArray(chunk.embedding) ||
                    chunk.embedding.length !== 384 ||
                    chunk.embedding.some(
                        value => !Number.isFinite(value)
                    )
                ) {
                    throw new Error(
                        `Invalid embedding for chunk: ${chunk.id}`
                    );
                }

                return {
                    id: chunk.id,

                    values: chunk.embedding,

                    metadata: {
                        text: chunk.text,
                        source: chunk.metadata.source,
                        chunkIndex: chunk.metadata.chunkIndex
                    }
                };

            });

            // Step 4: Upsert records
            const response = await index.upsert({
                records
            });

            console.log(
                `Uploaded ${start + records.length}/${chunks.length} vectors`
            );

            console.log(
                "Upsert response:",
                response
            );

        }

        // Step 5: Verify stored vectors
        const stats = await index.describeIndexStats();

        console.log("\n-------------------------------");
        console.log("PINECONE UPLOAD COMPLETED");
        console.log("-------------------------------");

        console.log("Index statistics:", stats);

        console.log(
            "\nTotal vectors in index:",
            stats.namespaces?.shopsphere?.recordCount ?? 0
        );

    } catch (error) {

        console.error("Vector upload failed:", error);
        process.exitCode = 1;

    }

}

uploadVectors();
