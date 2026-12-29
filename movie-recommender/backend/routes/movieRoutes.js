import { Router } from "express";

import { generateEmbedding } from "../services/embeddingService.js";

import {
  findTopSimilarMovies,
} from "../services/recommendationService.js";

// Create movie router
export function createMovieRouter(getMovies) {
  const router = Router();

  // Search-based movie recommendations
  router.post("/recommend/search", async (req, res) => {
    try {

      // Get user query
      const { query } = req.body;

      // Validate query
      if (typeof query !== "string" || !query.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid search query",
        });
      }

      // Get pre-generated movie embeddings
      const movies = getMovies();

      if (!movies || movies.length === 0) {
        return res.status(503).json({
          success: false,
          message: "Movie catalogue is not ready",
        });
      }

      // Generate embedding for user query
      console.log("Generating query embedding...");

      const queryEmbedding = await generateEmbedding(
        query.trim()
      );

      // Find top 3 similar movies
      const recommendations = findTopSimilarMovies(
        queryEmbedding,
        movies,
        3
      );

      // Return recommendations
      return res.status(200).json({
        success: true,
        query: query.trim(),
        count: recommendations.length,
        recommendations: recommendations.map((movie) => ({
            id: movie.id,
            title: movie.title,
            description: movie.description,
            similarity: Number(movie.similarity.toFixed(4)),
            })),
      });

    } catch (error) {
      console.error("Recommendation error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to generate recommendations",
      });
    }
  });

  // Movie-based recommendations
router.get("/recommend/:movieId", (req, res) => {
  try {

    // Get movie ID from URL
    const { movieId } = req.params;

    // Get embedded movie catalogue
    const movies = getMovies();

    if (!movies || movies.length === 0) {
      return res.status(503).json({
        success: false,
        message: "Movie catalogue is not ready",
      });
    }

    // Find the selected movie
    const selectedMovie = movies.find(
      (movie) => movie.id === movieId
    );

    // Check if movie exists
    if (!selectedMovie) {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }

    // Get recommendations using selected movie embedding
    const recommendations = findTopSimilarMovies(
      selectedMovie.embedding,
      movies,
      3,
      selectedMovie.title
    );

    // Return response
    return res.status(200).json({
      success: true,

      selectedMovie: {
        id: selectedMovie.id,
        title: selectedMovie.title,
        description: selectedMovie.description,
      },

      count: recommendations.length,

      recommendations: recommendations.map((movie) => ({
        id: movie.id,
        title: movie.title,
        description: movie.description,
        similarity: Number(movie.similarity.toFixed(4)),
      })),
    });

  } catch (error) {
    console.error("Movie recommendation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to find similar movies",
    });
  }
});

  return router;
}