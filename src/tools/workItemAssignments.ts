import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HacknplanClient } from "../hacknplan/client.js";

const PositiveInt = z.coerce.number().int().positive();

const AssignmentSchema = z.object({
  projectId: PositiveInt.describe("Numeric project identifier."),
  workItemId: PositiveInt.describe("Work item identifier."),
  userId: PositiveInt.describe("User identifier."),
});

const TaggingSchema = z.object({
  projectId: PositiveInt.describe("Numeric project identifier."),
  workItemId: PositiveInt.describe("Work item identifier."),
  tagId: PositiveInt.describe("Tag identifier."),
});

export function registerWorkItemAssignmentTools(server: McpServer, client: HacknplanClient): void {
  server.registerTool(
    "assign_work_item_user",
    {
      title: "Assign HacknPlan user",
      description: "Assigns a project user to the given work item.",
      inputSchema: AssignmentSchema,
    },
    async ({ projectId, workItemId, userId }) => {
      await client.assignUserToWorkItem(projectId, workItemId, userId);

      return {
        content: [
          {
            type: "text",
            text: `Assigned user ${userId} to work item #${workItemId}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "unassign_work_item_user",
    {
      title: "Unassign HacknPlan user",
      description: "Removes a user from the given work item.",
      inputSchema: AssignmentSchema,
    },
    async ({ projectId, workItemId, userId }) => {
      await client.unassignUserFromWorkItem(projectId, workItemId, userId);

      return {
        content: [
          {
            type: "text",
            text: `Removed user ${userId} from work item #${workItemId}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "add_work_item_tag",
    {
      title: "Add HacknPlan tag",
      description: "Adds a project tag to the work item.",
      inputSchema: TaggingSchema,
    },
    async ({ projectId, workItemId, tagId }) => {
      await client.addTagToWorkItem(projectId, workItemId, tagId);

      return {
        content: [
          {
            type: "text",
            text: `Added tag ${tagId} to work item #${workItemId}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "remove_work_item_tag",
    {
      title: "Remove HacknPlan tag",
      description: "Removes a project tag from the work item.",
      inputSchema: TaggingSchema,
    },
    async ({ projectId, workItemId, tagId }) => {
      await client.removeTagFromWorkItem(projectId, workItemId, tagId);

      return {
        content: [
          {
            type: "text",
            text: `Removed tag ${tagId} from work item #${workItemId}.`,
          },
        ],
      };
    },
  );
}
