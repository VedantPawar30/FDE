// Calculate cosine similarity between two vectors
export function cosineSimilarity(vectorA, vectorB) {

  // Validate vectors
  if (
    !Array.isArray(vectorA) ||
    !Array.isArray(vectorB) ||
    vectorA.length === 0 ||
    vectorA.length !== vectorB.length
  ) {
    throw new Error("Invalid vectors or dimension mismatch");
  }

  let dotProduct = 0;

  let magnitudeA = 0;
  let magnitudeB = 0;

  // Calculate dot product and magnitudes
  for (let i = 0; i < vectorA.length; i++) {

    const a = vectorA[i];
    const b = vectorB[i];

    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      throw new Error("Vectors must contain finite numbers");
    }

    dotProduct += a * b;

    magnitudeA += a * a;
    magnitudeB += b * b;
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  // Prevent division by zero
  if (magnitudeA === 0 || magnitudeB === 0) {
    throw new Error("Cannot compare zero vectors");
  }

  // Calculate cosine similarity
  return dotProduct / (magnitudeA * magnitudeB);
}

// Find top similar movies
export function findTopSimilarMovies(
  queryEmbedding,
  movies,
  limit = 3,
  excludeTitle = null
) {

  if (!Array.isArray(movies)) {
    throw new Error("Movies must be an array");
  }

  if (!Number.isInteger(limit) || limit <= 0) {
    throw new Error("Limit must be a positive integer");
  }

  // Normalize excluded title for comparison
  const excluded = excludeTitle?.trim().toLowerCase();

  // Calculate similarity for every movie
  const recommendations = movies
    .filter((movie) => {
      return (
        Array.isArray(movie.embedding) &&
        movie.title?.toLowerCase() !== excluded
      );
    })
    .map((movie) => {

      const similarity = cosineSimilarity(
        queryEmbedding,
        movie.embedding
      );

      return {
        id: movie.id,
        title: movie.title,
        description: movie.description,
        similarity: similarity,
        };
    });

  // Sort by highest similarity
  recommendations.sort(
    (a, b) => b.similarity - a.similarity
  );

  // Return top N movies
  return recommendations.slice(0, limit);
}