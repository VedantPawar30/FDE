import * as z from "zod/v4";

const tasks = [];
let nextId = 1;

export function registerTaskTools(server) {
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

  server.registerTool(
    "list_tasks",
    {
      description: "Retrieve all pending tasks.",
      inputSchema: z.object({})
    },
    async () => ({
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            tasks
          })
        }
      ]
    })
  );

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
      const taskIndex = tasks.findIndex((task) => task.id === taskId);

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
}
