
import {
  McpServer,
  createMcpHandler
} from "@modelcontextprotocol/server";

import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { toNodeHandler } from "@modelcontextprotocol/node";

import dotenv from "dotenv";
import { registerTaskTools } from "./taskTools.js";
import { registerTaskResources } from "./taskResources.js";

dotenv.config();

// ========================================
// 2. CREATE MCP SERVER FACTORY
// ========================================

function createTaskServer() {

  const server = new McpServer({
    name: "taskserver",
    version: "1.0.0"
  });

  registerTaskTools(server);
  registerTaskResources(server);

  return server;
}

// ========================================
// 3. CREATE STREAMABLE HTTP MCP HANDLER
// ========================================

const mcpHandler = createMcpHandler(createTaskServer);

// Adapt MCP handler to Node.js / Express
const nodeHandler = toNodeHandler(mcpHandler);

// ========================================
// 4. CREATE EXPRESS HTTP SERVER
// ========================================

const app = createMcpExpressApp();

app.all("/mcp", (req, res) => {
  void nodeHandler(req, res, req.body);
});

// ========================================
// 5. START SERVER
// ========================================

const PORT = process.env.PORT;

app.listen(PORT, "127.0.0.1", () => {

  console.log(
    `Task MCP Server running at http://127.0.0.1:${PORT}/mcp`
  );

});
