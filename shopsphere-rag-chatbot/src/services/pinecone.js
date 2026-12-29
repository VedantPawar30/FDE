
import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const API_KEY = process.env.PINECONE_API_KEY;
export const INDEX_NAME = process.env.PINECONE_INDEX_NAME;

if (!API_KEY) {
    throw new Error("PINECONE_API_KEY is missing from .env");
}

if (!INDEX_NAME) {
    throw new Error("PINECONE_INDEX_NAME is missing from .env");
}

// Initialize Pinecone client
export const pinecone = new Pinecone({
    apiKey: API_KEY
});

// Get the required Pinecone index
export async function getPineconeIndex() {

    const indexModel = await pinecone.indexes.describe(
        INDEX_NAME
    );

    // Use the index host and our application namespace
    const index = pinecone.index({
        host: indexModel.host,
        namespace: "shopsphere"
    });

    return index;
}
