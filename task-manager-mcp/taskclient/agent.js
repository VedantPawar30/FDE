
import "dotenv/config";

import {
    Agent,
    Runner,
    OpenAIProvider,
    MCPServerStreamableHttp,
    setTracingDisabled
} from "@openai/agents";

// Disable OpenAI tracing for this Groq-based project
setTracingDisabled(true);

if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is missing");
}

if (!process.env.MCP_SERVER_URL) {
    throw new Error("MCP_SERVER_URL is missing");
}


// Configure Groq as the model provider
const groqProvider = new OpenAIProvider({

    apiKey: process.env.GROQ_API_KEY,

    baseURL: "https://api.groq.com/openai/v1",

    useResponses: false

});

// Create MCP server connection
const taskServer = new MCPServerStreamableHttp({

    url: process.env.MCP_SERVER_URL,

    name: "taskserver",
    cacheToolsList: true

});

// Create Agent
const agent = new Agent({

    name: "Task Manager",

    instructions: `
        You are an AI Task Manager assistant.

        You can create, list and complete tasks.

        Use the available MCP tools to manage tasks.

        When completing a task using its title,
        first list the tasks to find its ID.

        Never invent task IDs.

        Always verify tool results before
        claiming an operation was successful.

        Respond in friendly, simple language.
    `,

    model: process.env.GROQ_MODEL,

    mcpServers: [taskServer]

});

// Create Agent Runner with Groq provider
const runner = new Runner({

    modelProvider: groqProvider

});

// Connect to MCP server
await taskServer.connect();

// Export a reusable assistant function
export async function runTaskAssistant(message) {

    const result = await runner.run(
        agent,
        message
    );

    return result.finalOutput;
}

// Export cleanup function
export async function closeAgent() {

    await taskServer.close();

}
