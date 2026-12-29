import { pipeline } from "@huggingface/transformers";

// Model configuration
const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

// Store the model loading promise
let extractorPromise = null;

// Load the model only once
async function getExtractor() {
  if (!extractorPromise) {
    console.log("Loading embedding model...");

    extractorPromise = pipeline(
      "feature-extraction",
      MODEL_ID
    ).catch((error) => {
      extractorPromise = null;
      throw error;
    });
  }

  return extractorPromise;
}

// Generate embedding for a single text
export async function generateEmbedding(text) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Text must be a non-empty string");
  }

  const extractor = await getExtractor();

  const output = await extractor(text, {
    pooling: "mean",
    normalize: true,
  });

  return output.tolist()[0];
}

// Generate embeddings for all movies
export async function generateMovieEmbeddings(movies) {
  if (!Array.isArray(movies) || movies.length === 0) {
    throw new Error("Movies array cannot be empty");
  }

  const extractor = await getExtractor();

  // Combine title and description
  const movieTexts = movies.map((movie, index) => {
    if (!movie.title || !movie.description) {
      throw new Error(`Invalid movie at index ${index}`);
    }

    return `${movie.title}. ${movie.description}`;
  });

  // Generate embeddings in a single batch
  const output = await extractor(movieTexts, {
    pooling: "mean",
    normalize: true,
  });

  // Convert Tensor into a JavaScript array
  const embeddings = output.tolist();

  // Attach each embedding to its corresponding movie
  return movies.map((movie, index) => ({
    ...movie,
    embedding: embeddings[index],
  }));
}