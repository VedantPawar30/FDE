
import { retrieveRelevantChunks } from "./retrieval.js";

import {
    generateAnswer,
    generateAnswerStream,
    FALLBACK_ANSWER
} from "./llm.js";


// Retrieve customer context
async function getCustomerContext(query) {

    if (typeof query !== "string" || !query.trim()) {
        throw new Error("Please provide a valid customer query.");
    }

    const retrievedChunks = await retrieveRelevantChunks(query, 3);

    const sources = [
        ...new Set(
            retrievedChunks.map(chunk => chunk.source)
        )
    ];

    return {
        retrievedChunks,
        sources
    };

}


// Existing non-streaming RAG operation
export async function answerCustomerQuery(query) {

    const { retrievedChunks, sources } =
        await getCustomerContext(query);

    const answer = retrievedChunks.length > 0
        ? await generateAnswer(query, retrievedChunks)
        : FALLBACK_ANSWER;

    return {
        query,
        answer,
        sources,
        retrievedChunks
    };

}


// New streaming RAG operation
export async function* streamCustomerQuery(query, signal) {

    // Step 1: Retrieve relevant chunks
    const { retrievedChunks, sources } =
        await getCustomerContext(query);

    // First send the source information
    yield {
        type: "sources",
        sources
    };

    // Step 2: Handle missing context
    if (retrievedChunks.length === 0) {

        yield {
            type: "token",
            token: FALLBACK_ANSWER
        };

        return;
    }

    // Step 3: Stream LLM response
    for await (
        const token of generateAnswerStream(
            query,
            retrievedChunks,
            { signal }
        )
    ) {

        yield {
            type: "token",
            token
        };

    }

}
