
import {
  McpServer,
  createMcpHandler
} from "@modelcontextprotocol/server";

import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { toNodeHandler } from "@modelcontextprotocol/node";

import * as z from "zod/v4";
import dotenv from "dotenv";

dotenv.config();

// ========================================
// 1. TASK STORAGE
// ========================================

const tasks = [];

let nextId = 1;

// ========================================
// 2. CREATE MCP SERVER FACTORY
// ========================================

function createTaskServer() {

  const server = new McpServer({
    name: "taskserver",
    version: "1.0.0"
  });

  // ======================================
  // TOOL 1: CREATE TASK
  // ======================================

  server.registerTool(
    "create_task",
    {
      description: "Create a new task with the given title.",

      inputSchema: z.object({
        title: z.string()
          .trim()
          .min(1)
          .describe("The title of the task to create")
      })
    },

    async ({ title }) => {

      const newTask = {
        id: `task-${nextId++}`,
        title
      };

      tasks.push(newTask);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              message: "Task created successfully",
              task: newTask
            })
          }
        ]
      };
    }
  );

  // ======================================
  // TOOL 2: LIST TASKS
  // ======================================

  server.registerTool(
    "list_tasks",
    {
      description: "Retrieve all pending tasks.",

      inputSchema: z.object({})
    },

    async () => {

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              tasks
            })
          }
        ]
      };
    }
  );

  // ======================================
  // TOOL 3: COMPLETE TASK
  // ======================================

  server.registerTool(
    "complete_task",
    {
      description:
        "Complete a task by removing it from the pending tasks list using its ID.",

      inputSchema: z.object({
        taskId: z.string()
          .min(1)
          .describe("The ID of the task to complete")
      })
    },

    async ({ taskId }) => {

      const taskIndex = tasks.findIndex(
        (task) => task.id === taskId
      );

      if (taskIndex === -1) {

        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Task with ID ${taskId} was not found.`
            }
          ]
        };
      }

      const [completedTask] = tasks.splice(taskIndex, 1);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              message: "Task completed successfully",
              completedTask
            })
          }
        ]
      };
    }
  );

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
