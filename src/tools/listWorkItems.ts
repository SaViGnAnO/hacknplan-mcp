import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HacknplanClient } from "../hacknplan/client.js";
import type { HacknplanWorkItem } from "../hacknplan/types.js";

const SortFieldValues = [
  "id",
  "name",
  "duedate",
  "updatedate",
  "closingdate",
  "board",
  "designelement",
  "stage",
  "category",
  "importancelevel",
] as const;

const SortModeValues = ["asc", "desc"] as const;

const PositiveInt = z.coerce.number().int().positive();

const ListWorkItemsArgsSchema = z.object({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  boardId: PositiveInt.optional().describe("Filter by board id."),
  milestoneId: PositiveInt.optional().describe("Filter by milestone id."),
  categoryId: PositiveInt.optional().describe("Filter by category id."),
  userId: PositiveInt.optional().describe("Filter by assigned user id."),
  stageId: PositiveInt.optional().describe("Filter by workflow stage id."),
  importanceLevelId: PositiveInt.optional().describe("Filter by importance level."),
  offset: z.coerce.number().int().min(0).optional().describe("Pagination offset."),
  limit: z.coerce.number().int().min(1).max(100).optional().describe("Pagination limit (max 100)."),
  sortField: z.enum(SortFieldValues).optional().describe("Field used to sort the result."),
  sortMode: z.enum(SortModeValues).optional().describe("Sort direction."),
  searchTerms: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe("Free-text search that matches title or description."),
});

export function registerListWorkItemsTool(server: McpServer, client: HacknplanClient): void {
  server.registerTool(
    "list_work_items",
    {
      title: "List HacknPlan work items",
      description: "Lists project work items with filters for board, milestone, stage, assignee, importance, and text search.",
      inputSchema: ListWorkItemsArgsSchema,
    },
    async (args) => {
      const items = await client.listWorkItems(args.projectId, {
        boardId: args.boardId,
        milestoneId: args.milestoneId,
        categoryId: args.categoryId,
        userId: args.userId,
        stageId: args.stageId,
        importanceLevelId: args.importanceLevelId,
        offset: args.offset,
        limit: args.limit,
        sortField: args.sortField,
        sortMode: args.sortMode,
        searchTerms: safeTrim(args.searchTerms),
      });

      return {
        content: [
          {
            type: "text",
            text: formatWorkItems(items),
          },
        ],
      };
    },
  );
}

function formatWorkItems(items: HacknplanWorkItem[]): string {
  if (items.length === 0) {
    return "No work items matched the provided filters.";
  }

  const lines = items.map((item) => {
    const parts = [
      `- ${item.title} (#${item.id})`,
      `[stage: ${item.stage}]`,
      item.boardName ? `board: ${item.boardName}` : undefined,
      item.assignedTo ? `assigned: ${item.assignedTo}` : undefined,
      item.milestoneId ? `milestone ${item.milestoneId}` : undefined,
      item.dueDate ? `due ${item.dueDate}` : undefined,
      item.closingDate ? `closed ${item.closingDate}` : undefined,
    ].filter(Boolean);

    return parts.join(" ");
  });

  return [`Found ${items.length} work item(s):`, ...lines].join("\n");
}

function safeTrim(value?: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}
