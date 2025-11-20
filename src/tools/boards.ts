import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HacknplanClient } from "../hacknplan/client.js";
import type {
  HacknplanCreateBoardInput,
  HacknplanPatchBoardInput,
  HacknplanProjectBoard,
} from "../hacknplan/types.js";

const PositiveInt = z.coerce.number().int().positive();

const BoardFieldSchema = z.object({
  description: z.string().trim().min(1).optional(),
  generalInfo: z.string().trim().min(1).optional(),
  startDate: z.string().trim().min(1).optional(),
  dueDate: z.string().trim().min(1).optional(),
  milestoneId: PositiveInt.optional(),
});

const ListBoardsSchema = z.object({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  includeClosed: z.boolean().optional().describe("When true, includes closed boards/sprints."),
});

const CreateBoardSchema = BoardFieldSchema.extend({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  name: z.string().trim().min(1).describe("Board name."),
});

const UpdateBoardSchema = BoardFieldSchema.partial().extend({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  boardId: PositiveInt.describe("Board identifier."),
  name: z.string().trim().min(1).optional(),
});

const CloseBoardSchema = z.object({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  boardId: PositiveInt.describe("Board identifier."),
  closeTasks: z.boolean().default(false).describe("When true, closes open work items too."),
  tasksTargetBoardId: PositiveInt.optional().describe("Board that receives rolled-over tasks."),
});

const ReopenBoardSchema = z.object({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  boardId: PositiveInt.describe("Board identifier."),
});

export function registerBoardTools(server: McpServer, client: HacknplanClient): void {
  server.registerTool(
    "list_boards",
    {
      title: "List HacknPlan boards/sprints",
      description: "Lists project boards (sprints) including closed iterations if requested.",
      inputSchema: ListBoardsSchema,
    },
    async ({ projectId, includeClosed }) => {
      const boards = await client.listBoards(projectId, { includeClosed });

      return {
        content: [
          {
            type: "text",
            text: formatBoards(boards),
          },
        ],
      };
    },
  );

  server.registerTool(
    "create_board",
    {
      title: "Create HacknPlan board (sprint)",
      description: "Creates a new board/sprint under the given project.",
      inputSchema: CreateBoardSchema,
    },
    async ({ projectId, ...input }) => {
      const board = await client.createBoard(projectId, buildCreateBoardInput(input));

      return {
        content: [
          {
            type: "text",
            text: `Created board ${formatBoard(board)}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "update_board",
    {
      title: "Update HacknPlan board",
      description: "Patches a board's metadata (name, timeline, notes).",
      inputSchema: UpdateBoardSchema.refine(
        (value) => !!(value.name || value.description || value.generalInfo || value.startDate || value.dueDate || value.milestoneId),
        { message: "Provide at least one field to update." },
      ),
    },
    async ({ projectId, boardId, ...patch }) => {
      const updated = await client.patchBoard(projectId, boardId, buildBoardPatch(patch));

      return {
        content: [
          {
            type: "text",
            text: `Updated board ${formatBoard(updated)}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "close_board",
    {
      title: "Close HacknPlan board",
      description: "Marks a board/sprint as closed with optional task rollover.",
      inputSchema: CloseBoardSchema,
    },
    async ({ projectId, boardId, closeTasks, tasksTargetBoardId }) => {
      const shouldCloseTasks = closeTasks ?? false;
      await client.closeBoard(projectId, boardId, {
        closeTasks: shouldCloseTasks,
        tasksTargetBoardId,
      });

      const detail = shouldCloseTasks
        ? tasksTargetBoardId
          ? `Open tasks moved to board ${tasksTargetBoardId}.`
          : "Open tasks closed in place."
        : "Tasks left untouched.";

      return {
        content: [
          {
            type: "text",
            text: `Board #${boardId} closed. ${detail}`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "reopen_board",
    {
      title: "Reopen HacknPlan board",
      description: "Reopens a previously closed board/sprint.",
      inputSchema: ReopenBoardSchema,
    },
    async ({ projectId, boardId }) => {
      await client.reopenBoard(projectId, boardId);

      return {
        content: [
          {
            type: "text",
            text: `Board #${boardId} reopened and ready for scheduling.`,
          },
        ],
      };
    },
  );
}

function buildCreateBoardInput(
  input: Omit<z.infer<typeof CreateBoardSchema>, "projectId">,
): HacknplanCreateBoardInput {
  return {
    name: input.name.trim(),
    description: optionalString(input.description),
    generalInfo: optionalString(input.generalInfo),
    startDate: optionalString(input.startDate),
    dueDate: optionalString(input.dueDate),
    milestoneId: input.milestoneId,
  };
}

function buildBoardPatch(
  input: Omit<z.infer<typeof UpdateBoardSchema>, "projectId" | "boardId">,
): HacknplanPatchBoardInput {
  return {
    ...(input.name ? { name: input.name.trim() } : undefined),
    description: optionalString(input.description),
    generalInfo: optionalString(input.generalInfo),
    startDate: optionalString(input.startDate),
    dueDate: optionalString(input.dueDate),
    milestoneId: input.milestoneId,
  };
}

function optionalString(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function formatBoards(boards: HacknplanProjectBoard[]): string {
  if (boards.length === 0) {
    return "No boards found for the requested project.";
  }

  const lines = boards.map((board) => `- ${formatBoard(board)}`);
  return [`Found ${boards.length} board(s):`, ...lines].join("\n");
}

function formatBoard(board: HacknplanProjectBoard): string {
  const details = [
    `${board.name} (#${board.boardId})`,
    board.milestoneId ? `milestone ${board.milestoneId}` : undefined,
    board.startDate ? `start ${board.startDate}` : undefined,
    board.dueDate ? `due ${board.dueDate}` : undefined,
    board.closingDate ? `closed ${board.closingDate}` : undefined,
  ].filter(Boolean);

  return details.join(" | ");
}