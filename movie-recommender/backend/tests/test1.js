import { cosineSimilarity } from "../services/recommendationService.js";

// Example vectors
const vectorA = [1, 2];
const vectorB = [2, 1];

// Calculate cosine similarity
const similarity = cosineSimilarity(
  vectorA,
  vectorB
);

console.log("Vector A:", vectorA);
console.log("Vector B:", vectorB);

console.log(
  "Cosine Similarity:",
  similarity.toFixed(4)
);