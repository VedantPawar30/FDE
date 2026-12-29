
import "dotenv/config";
import { Pinecone } from "@pinecone-database/pinecone";

const API_KEY = process.env.PINECONE_API_KEY;
const INDEX_NAME = process.env.PINECONE_INDEX_NAME;

async function createIndex() {

    try {

        if (!API_KEY || !INDEX_NAME) {
            throw new Error("Missing Pinecone environment variables.");
        }

        const pinecone = new Pinecone({
            apiKey: API_KEY
        });

        console.log("Creating Pinecone index...");

        const indexModel = await pinecone.indexes.create({

            name: INDEX_NAME,

            schema: {
                fields: {
                    _values: {
                        type: "dense_vector",
                        dimension: 384,
                        metric: "cosine"
                    }
                }
            },

            deployment: {
                deploymentType: "managed",
                cloud: "aws",
                region: "us-east-1"
            },

            waitUntilReady: true,
            timeout: 180000

        });

        console.log("\nPinecone index created successfully!");
        console.log("Index name:", INDEX_NAME);
        console.log("Index host:", indexModel.host);

    } catch (error) {

        console.error("Index creation failed:", error.message);
        process.exitCode = 1;

    }

}

createIndex();
