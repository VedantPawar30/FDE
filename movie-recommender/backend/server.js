import express from "express";
import cors from "cors";
import { readFile } from "node:fs/promises";
import dotenv from "dotenv";
import { createMovieRouter } from "./routes/movieRoutes.js";
dotenv.config();

import {
  generateEmbedding,
  generateMovieEmbeddings,
} from "./services/embeddingService.js";

const app = express();

const PORT = process.env.PORT;

// Middleware
app.use(cors());
app.use(express.json());

// Store embedded movies in memory
let moviesWithEmbeddings = [];

// Health check API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Movie Recommender Backend is running!",
  });
});

// Register movie recommendation routes
app.use(
  "/api",
  createMovieRouter(() => moviesWithEmbeddings)
);

// Check embedding status
app.get("/api/embeddings/status", (req, res) => {
  res.json({
    success: true,
    totalMovies: moviesWithEmbeddings.length,
    dimensions:
      moviesWithEmbeddings[0]?.embedding.length || 0,
    sampleMovie:
      moviesWithEmbeddings[0]?.title || null,
  });
});

// Test query embedding
app.post("/api/embeddings/preview", async (req, res) => {
  try {
    const { query } = req.body;

    if (typeof query !== "string" || !query.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid query",
      });
    }

    const embedding = await generateEmbedding(query);

    res.json({
      success: true,
      query,
      dimensions: embedding.length,
      embeddingPreview: embedding.slice(0, 5),
    });

  } catch (error) {
    console.error("Query embedding error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate query embedding",
    });
  }
});

// Initialize backend
async function startServer() {
  try {
    console.log("Loading movies.json...");

    const movieData = await readFile(
      new URL("./data/movies.json", import.meta.url),
      "utf-8"
    );

    const movies = JSON.parse(movieData).map((movie) => ({
      ...movie,

      id: movie.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    }));

    console.log(`Loaded ${movies.length} movies.`);

    console.log("Generating movie embeddings...");

    moviesWithEmbeddings =
      await generateMovieEmbeddings(movies);

    console.log(
      `Generated embeddings for ${moviesWithEmbeddings.length} movies.`
    );

    console.log(
      `Embedding dimensions: ${
        moviesWithEmbeddings[0].embedding.length
      }`
    );

    app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT}`
      );
    });

  } catch (error) {
    console.error("Backend initialization failed:", error);
    process.exit(1);
  }
}

startServer();