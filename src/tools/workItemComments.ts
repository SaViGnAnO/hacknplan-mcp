import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HacknplanClient } from "../hacknplan/client.js";
import type { HacknplanWorkItemComment, HacknplanPagedResult } from "../hacknplan/types.js";

const PositiveInt = z.coerce.number().int().positive();

const CommentListSchema = z.object({
  projectId: PositiveInt.describe("Numeric project identifier."),
  workItemId: PositiveInt.describe("Work item identifier."),
  offset: z.coerce.number().int().min(0).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

const CommentMutationSchema = z.object({
  projectId: PositiveInt.describe("Numeric project identifier."),
  workItemId: PositiveInt.describe("Work item identifier."),
  text: z.string().trim().min(1).describe("Comment body."),
});

const CommentUpdateSchema = CommentMutationSchema.extend({
  commentId: PositiveInt.describe("Comment identifier."),
});

const CommentDeleteSchema = z.object({
  projectId: PositiveInt.describe("Numeric project identifier."),
  workItemId: PositiveInt.describe("Work item identifier."),
  commentId: PositiveInt.describe("Comment identifier."),
});

export function registerWorkItemCommentTools(server: McpServer, client: HacknplanClient): void {
  server.registerTool(
    "list_work_item_comments",
    {
      title: "List HacknPlan work item comments",
      description: "Lists comments for a given work item (paginated).",
      inputSchema: CommentListSchema,
    },
    async ({ projectId, workItemId, offset, limit }) => {
      const page = await client.listWorkItemComments(projectId, workItemId, { offset, limit });

      return {
        content: [
          {
            type: "text",
            text: formatCommentPage(page),
          },
        ],
      };
    },
  );

  server.registerTool(
    "add_work_item_comment",
    {
      title: "Add HacknPlan work item comment",
      description: "Creates a new comment on the specified work item.",
      inputSchema: CommentMutationSchema,
    },
    async ({ projectId, workItemId, text }) => {
      const comment = await client.addWorkItemComment(projectId, workItemId, text.trim());

      return {
        content: [
          {
            type: "text",
            text: `Added comment #${comment.commentId} by ${comment.user?.name ?? "unknown user"}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "update_work_item_comment",
    {
      title: "Update HacknPlan work item comment",
      description: "Updates an existing comment body.",
      inputSchema: CommentUpdateSchema,
    },
    async ({ projectId, workItemId, commentId, text }) => {
      const comment = await client.updateWorkItemComment(projectId, workItemId, commentId, text.trim());

      return {
        content: [
          {
            type: "text",
            text: `Updated comment #${comment.commentId}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "delete_work_item_comment",
    {
      title: "Delete HacknPlan work item comment",
      description: "Deletes a comment from the work item.",
      inputSchema: CommentDeleteSchema,
    },
    async ({ projectId, workItemId, commentId }) => {
      await client.deleteWorkItemComment(projectId, workItemId, commentId);

      return {
        content: [
          {
            type: "text",
            text: `Deleted comment #${commentId}.`,
          },
        ],
      };
    },
  );
}

function formatCommentPage(page: HacknplanPagedResult<HacknplanWorkItemComment>): string {
  if (page.items.length === 0) {
    return "No comments found for the requested work item.";
  }

  const lines = page.items.map((comment) => {
    const author = comment.user?.name ?? "unknown";
    return `- [${author}] ${comment.text}`;
  });

  return [`Showing ${page.items.length} comment(s) (offset ${page.offset}).`, ...lines].join("\n");
}
