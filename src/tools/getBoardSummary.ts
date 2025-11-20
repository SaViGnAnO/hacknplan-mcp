import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HacknplanClient } from "../hacknplan/client.js";
import type { HacknplanBoardSummary } from "../hacknplan/types.js";

const GetBoardSummaryArgsSchema = z.object({
  projectId: z.coerce.number().int().positive().describe("Numeric HacknPlan project identifier."),
  boardId: z.coerce.number().int().positive().describe("Numeric HacknPlan board identifier."),
});

export function registerGetBoardSummaryTool(server: McpServer, client: HacknplanClient): void {
  server.registerTool(
    "get_board_summary",
    {
      title: "Get HacknPlan board summary",
      description: "Returns metadata about a HacknPlan board/project, including its description and type.",
      inputSchema: GetBoardSummaryArgsSchema,
    },
    async ({ projectId, boardId }) => {
      const summary = await client.getBoardSummary(projectId, boardId);

      return {
        content: [
          {
            type: "text",
            text: formatSummary(summary),
          },
        ],
      };
    },
  );
}

function formatSummary(summary: HacknplanBoardSummary): string {
  const lines = [
    `Board: ${summary.name} (#${summary.boardId})`,
    summary.description ? `Description: ${summary.description}` : undefined,
    summary.generalInfo ? `Notes: ${summary.generalInfo}` : undefined,
    summary.milestoneId ? `Milestone: ${summary.milestoneId}` : undefined,
    summary.startDate ? `Start: ${summary.startDate}` : undefined,
    summary.dueDate ? `Due: ${summary.dueDate}` : undefined,
    summary.closingDate ? `Closed: ${summary.closingDate}` : undefined,
  ].filter(Boolean);

  return lines.join("\n");
}
