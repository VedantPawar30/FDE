
import { embedText } from "./embedding.js";
import { getPineconeIndex } from "./pinecone.js";

const EMBEDDING_DIMENSIONS = 384;

// Retrieve relevant chunks for a customer query
export async function retrieveRelevantChunks(
    query,
    topK = 3
) {

    // Validate query
    if (typeof query !== "string" || !query.trim()) {
        throw new Error("Please provide a valid query.");
    }

    if (!Number.isInteger(topK) || topK < 1 || topK > 100) {
        throw new Error("topK must be an integer between 1 and 100.");
    }

    // Step 1: Generate query embedding
    console.log("\nGenerating query embedding...");

    const queryEmbedding = await embedText(query);

    if (queryEmbedding.length !== EMBEDDING_DIMENSIONS) {
        throw new Error("Query embedding dimensions do not match.");
    }

    console.log("Query embedding generated!");

    // Step 2: Get Pinecone index
    const index = await getPineconeIndex();

    // Step 3: Perform similarity search
    console.log("Searching Pinecone...");

    const searchResults = await index.query({

        vector: queryEmbedding,

        topK: topK,

        includeMetadata: true

    });

    // Step 4: Extract useful information
    const relevantChunks = (searchResults.matches ?? [])
        .filter(match => typeof match.metadata?.text === "string")
        .map(match => ({

            id: match.id,

            score: match.score,

            text: match.metadata.text,

            source: match.metadata.source,

            chunkIndex: match.metadata.chunkIndex

        }));

    return relevantChunks;

}
