
import { retrieveRelevantChunks } from "../services/retrieval.js";

async function testRetrieval() {

    try {

        // Test customer query
        const query = process.argv.slice(2).join(" ")
            || "How many days do I have to return a product?";

        console.log("\nCustomer query:", query);

        // Retrieve top 3 matching chunks
        const results = await retrieveRelevantChunks(query, 3);

        console.log("\n========== RETRIEVED RESULTS ==========");

        if (results.length === 0) {
            console.log("No matching chunks found.");
            return;
        }

        results.forEach((chunk, index) => {

            console.log(`\nResult ${index + 1}`);

            console.log("ID:", chunk.id);

            console.log("Similarity Score:", chunk.score);

            console.log("Source:", chunk.source);

            console.log("Chunk Index:", chunk.chunkIndex);

            console.log("Text:", chunk.text);

            console.log("-----------------------------------");

        });

    } catch (error) {

        console.error("Retrieval failed:", error);

    }

}

testRetrieval();
