import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HacknplanClient } from "../hacknplan/client.js";
import type {
  HacknplanCloseMilestoneInput,
  HacknplanCreateMilestoneInput,
  HacknplanMilestone,
  HacknplanPatchMilestoneInput,
} from "../hacknplan/types.js";

const PositiveInt = z.coerce.number().int().positive();

const MilestoneFieldsSchema = z.object({
  generalInfo: z.string().trim().min(1).optional(),
  startDate: z.string().trim().min(1).optional(),
  dueDate: z.string().trim().min(1).optional(),
});

const ListMilestonesSchema = z.object({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  includeBoards: z.boolean().optional().describe("Include boards linked to each milestone."),
  includeClosed: z.boolean().optional().describe("Include closed milestones."),
});

const CreateMilestoneSchema = MilestoneFieldsSchema.extend({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  name: z.string().trim().min(1).describe("Milestone name."),
});

const UpdateMilestoneSchema = MilestoneFieldsSchema.partial().extend({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  milestoneId: PositiveInt.describe("Milestone identifier."),
  name: z.string().trim().min(1).optional(),
});

const CloseMilestoneSchema = z.object({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  milestoneId: PositiveInt.describe("Milestone identifier."),
  closeBoards: z.boolean().default(false).describe("Close boards that belong to the milestone."),
  boardsTargetMilestoneId: PositiveInt.optional().describe("Milestone that receives rolled-over boards."),
  closeTasks: z.boolean().optional().describe("If closing boards, also close their tasks."),
  tasksTargetBoardId: PositiveInt.optional().describe("Board that receives rolled-over tasks when closing."),
});

const ReopenMilestoneSchema = z.object({
  projectId: PositiveInt.describe("Numeric HacknPlan project identifier."),
  milestoneId: PositiveInt.describe("Milestone identifier."),
});

export function registerMilestoneTools(server: McpServer, client: HacknplanClient): void {
  server.registerTool(
    "list_milestones",
    {
      title: "List HacknPlan milestones",
      description: "Lists milestones with optional closed/board metadata.",
      inputSchema: ListMilestonesSchema,
    },
    async ({ projectId, includeBoards, includeClosed }) => {
      const milestones = await client.listMilestones(projectId, { includeBoards, includeClosed });

      return {
        content: [
          {
            type: "text",
            text: formatMilestones(milestones),
          },
        ],
      };
    },
  );

  server.registerTool(
    "create_milestone",
    {
      title: "Create HacknPlan milestone",
      description: "Creates a milestone/release for the project roadmap.",
      inputSchema: CreateMilestoneSchema,
    },
    async ({ projectId, ...input }) => {
      const milestone = await client.createMilestone(projectId, buildCreateMilestoneInput(input));

      return {
        content: [
          {
            type: "text",
            text: `Created milestone ${formatMilestone(milestone)}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "update_milestone",
    {
      title: "Update HacknPlan milestone",
      description: "Updates milestone metadata like name, timeframe, and notes.",
      inputSchema: UpdateMilestoneSchema.refine(
        (value) => !!(value.name || value.generalInfo || value.startDate || value.dueDate),
        { message: "Provide at least one field to update." },
      ),
    },
    async ({ projectId, milestoneId, ...patch }) => {
      const updated = await client.patchMilestone(projectId, milestoneId, buildMilestonePatch(patch));

      return {
        content: [
          {
            type: "text",
            text: `Updated milestone ${formatMilestone(updated)}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "close_milestone",
    {
      title: "Close HacknPlan milestone",
      description: "Closes a milestone and optionally cascades board/task closure.",
      inputSchema: CloseMilestoneSchema,
    },
    async ({ projectId, milestoneId, closeBoards, boardsTargetMilestoneId, closeTasks, tasksTargetBoardId }) => {
      const shouldCloseBoards = closeBoards ?? false;
      const payload: HacknplanCloseMilestoneInput = {
        closeBoards: shouldCloseBoards,
        boardsTargetMilestoneId,
        closeTasks,
        tasksTargetBoardId,
      };

      await client.closeMilestone(projectId, milestoneId, payload);

      return {
        content: [
          {
            type: "text",
            text: `Milestone #${milestoneId} closed. Boards ${shouldCloseBoards ? "were" : "were not"} closed automatically.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "reopen_milestone",
    {
      title: "Reopen HacknPlan milestone",
      description: "Reopens a previously closed milestone.",
      inputSchema: ReopenMilestoneSchema,
    },
    async ({ projectId, milestoneId }) => {
      await client.reopenMilestone(projectId, milestoneId);

      return {
        content: [
          {
            type: "text",
            text: `Milestone #${milestoneId} reopened.`,
          },
        ],
      };
    },
  );
}

function buildCreateMilestoneInput(
  input: Omit<z.infer<typeof CreateMilestoneSchema>, "projectId">,
): HacknplanCreateMilestoneInput {
  return {
    name: input.name.trim(),
    generalInfo: optionalString(input.generalInfo),
    startDate: optionalString(input.startDate),
    dueDate: optionalString(input.dueDate),
  };
}

function buildMilestonePatch(
  input: Omit<z.infer<typeof UpdateMilestoneSchema>, "projectId" | "milestoneId">,
): HacknplanPatchMilestoneInput {
  return {
    ...(input.name ? { name: input.name.trim() } : undefined),
    generalInfo: optionalString(input.generalInfo),
    startDate: optionalString(input.startDate),
    dueDate: optionalString(input.dueDate),
  };
}

function optionalString(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function formatMilestones(milestones: HacknplanMilestone[]): string {
  if (milestones.length === 0) {
    return "No milestones found for the requested project.";
  }

  const lines = milestones.map((milestone) => `- ${formatMilestone(milestone)}`);
  return [`Found ${milestones.length} milestone(s):`, ...lines].join("\n");
}

function formatMilestone(milestone: HacknplanMilestone): string {
  const details = [
    `${milestone.name} (#${milestone.milestoneId})`,
    milestone.startDate ? `start ${milestone.startDate}` : undefined,
    milestone.dueDate ? `due ${milestone.dueDate}` : undefined,
    milestone.closingDate ? `closed ${milestone.closingDate}` : undefined,
  ].filter(Boolean);

  return details.join(" | ");
}
