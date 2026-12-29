
import { pipeline } from "@huggingface/transformers";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

const EMBEDDING_DIMENSIONS = 384;

let extractorPromise = null;

// Load the model only once
async function getExtractor() {

    if (!extractorPromise) {

        console.log("Loading embedding model...");

        extractorPromise = pipeline(
            "feature-extraction",
            MODEL_ID
        ).catch(error => {
            // Allow another attempt if model loading fails
            extractorPromise = null;
            throw error;
        });

    }

    return extractorPromise;
}

// Generate embeddings for multiple texts
export async function embedTexts(texts) {

    if (!Array.isArray(texts) || texts.length === 0) {
        throw new Error("Please provide a non-empty array of texts.");
    }

    if (texts.some(text => typeof text !== "string" || !text.trim())) {
        throw new Error("Every input must be a non-empty string.");
    }

    const extractor = await getExtractor();

    const output = await extractor(texts, {
        pooling: "mean",
        normalize: true
    });

    const embeddings = output.tolist();

    // Validate generated embeddings
    if (embeddings.length !== texts.length) {
        throw new Error("Unexpected number of embeddings.");
    }

    for (const vector of embeddings) {

        if (
            vector.length !== EMBEDDING_DIMENSIONS ||
            vector.some(value => !Number.isFinite(value))
        ) {
            throw new Error("Invalid embedding generated.");
        }

    }

    return embeddings;
}

// Generate embedding for a single text
export async function embedText(text) {

    const [embedding] = await embedTexts([text]);

    return embedding;
}
