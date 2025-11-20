import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { HacknplanClient } from "../hacknplan/client.js";
import type {
  HacknplanCreateWorkItemInput,
  HacknplanPatchWorkItemInput,
  HacknplanWorkItemDetails,
} from "../hacknplan/types.js";

const PositiveInt = z.coerce.number().int().positive();
const NonNegativeNumber = z.number().min(0);

const OptionalArrayOfIds = z
  .array(PositiveInt)
  .nonempty()
  .optional()
  .describe("One or more numeric identifiers.");

const WorkItemFieldSchema = z.object({
  description: z.string().trim().min(1).optional(),
  categoryId: PositiveInt.optional(),
  boardId: PositiveInt.optional(),
  stageId: PositiveInt.optional(),
  milestoneId: PositiveInt.optional(),
  designElementId: PositiveInt.optional(),
  assignedUserIds: OptionalArrayOfIds,
  tagIds: OptionalArrayOfIds,
  dueDate: z.string().trim().min(1).optional(),
});

const CreateWorkItemSchema = WorkItemFieldSchema.extend({
  projectId: PositiveInt.describe("Numeric project identifier."),
  title: z.string().trim().min(1).describe("Work item title."),
  isStory: z.boolean().describe("Flag stories vs. tasks."),
  estimatedCost: NonNegativeNumber.describe("Estimated effort/cost."),
  importanceLevelId: PositiveInt.describe("Importance level identifier."),
});

const UpdateWorkItemSchema = WorkItemFieldSchema.partial().extend({
  projectId: PositiveInt.describe("Numeric project identifier."),
  workItemId: PositiveInt.describe("Work item identifier."),
  title: z.string().trim().min(1).optional(),
  isStory: z.boolean().optional(),
  estimatedCost: NonNegativeNumber.optional(),
  importanceLevelId: PositiveInt.optional(),
});

const WorkItemIdentitySchema = z.object({
  projectId: PositiveInt.describe("Numeric project identifier."),
  workItemId: PositiveInt.describe("Work item identifier."),
});

const MoveStageSchema = WorkItemIdentitySchema.extend({
  stageId: PositiveInt.describe("Target workflow stage id."),
});

const CompletionSchema = WorkItemIdentitySchema.extend({
  completed: z.boolean().describe("When true, sets a closing date on the work item."),
});

export function registerWorkItemCrudTools(server: McpServer, client: HacknplanClient): void {
  server.registerTool(
    "get_work_item",
    {
      title: "Get HacknPlan work item",
      description: "Retrieves full details for a specific work item.",
      inputSchema: WorkItemIdentitySchema,
    },
    async ({ projectId, workItemId }) => {
      const workItem = await client.getWorkItem(projectId, workItemId);

      return {
        content: [
          {
            type: "text",
            text: formatWorkItemDetails(workItem),
          },
        ],
      };
    },
  );

  server.registerTool(
    "create_work_item",
    {
      title: "Create HacknPlan work item",
      description: "Creates a backlog item/story under the specified project.",
      inputSchema: CreateWorkItemSchema,
    },
    async ({ projectId, ...input }) => {
      const payload = buildCreatePayload(input);
      const created = await client.createWorkItem(projectId, payload);

      return {
        content: [
          {
            type: "text",
            text: `Created work item #${created.workItemId}: ${created.title}`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "update_work_item",
    {
      title: "Update HacknPlan work item",
      description: "Patches a work item's metadata (stage, board, estimates, dates).",
      inputSchema: UpdateWorkItemSchema.refine(
        (value) =>
          !!(
            value.title ||
            value.description ||
            value.boardId ||
            value.stageId ||
            value.milestoneId ||
            value.designElementId ||
            value.categoryId ||
            value.dueDate ||
            value.assignedUserIds ||
            value.tagIds ||
            value.isStory !== undefined ||
            value.estimatedCost !== undefined ||
            value.importanceLevelId
          ),
        { message: "Provide at least one field to update." },
      ),
    },
    async ({ projectId, workItemId, ...patch }) => {
      const payload = buildPatchPayload(patch);
      const updated = await client.patchWorkItem(projectId, workItemId, payload);

      return {
        content: [
          {
            type: "text",
            text: `Updated work item #${updated.workItemId}: ${updated.title}`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "delete_work_item",
    {
      title: "Delete HacknPlan work item",
      description: "Deletes a work item permanently.",
      inputSchema: WorkItemIdentitySchema,
    },
    async ({ projectId, workItemId }) => {
      await client.deleteWorkItem(projectId, workItemId);

      return {
        content: [
          {
            type: "text",
            text: `Deleted work item #${workItemId}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "move_work_item_stage",
    {
      title: "Move HacknPlan work item stage",
      description: "Transitions a work item to a new workflow stage.",
      inputSchema: MoveStageSchema,
    },
    async ({ projectId, workItemId, stageId }) => {
      await client.patchWorkItem(projectId, workItemId, { stageId });

      return {
        content: [
          {
            type: "text",
            text: `Work item #${workItemId} moved to stage ${stageId}.`,
          },
        ],
      };
    },
  );

  server.registerTool(
    "set_work_item_completion",
    {
      title: "Toggle HacknPlan work item completion",
      description: "Sets or clears the work item's closing date.",
      inputSchema: CompletionSchema,
    },
    async ({ projectId, workItemId, completed }) => {
      await client.patchWorkItem(projectId, workItemId, {
        closingDate: completed ? new Date().toISOString() : null,
      });

      return {
        content: [
          {
            type: "text",
            text: `Work item #${workItemId} ${completed ? "closed" : "reopened"}.`,
          },
        ],
      };
    },
  );
}

function buildCreatePayload(
  input: Omit<z.infer<typeof CreateWorkItemSchema>, "projectId">,
): HacknplanCreateWorkItemInput {
  return {
    title: input.title.trim(),
    description: optionalString(input.description),
    isStory: input.isStory,
    estimatedCost: input.estimatedCost,
    importanceLevelId: input.importanceLevelId,
    categoryId: input.categoryId,
    boardId: input.boardId,
    stageId: input.stageId,
    milestoneId: input.milestoneId,
    designElementId: input.designElementId,
    assignedUserIds: input.assignedUserIds,
    tagIds: input.tagIds,
    dueDate: optionalString(input.dueDate),
  };
}

function buildPatchPayload(
  input: Omit<z.infer<typeof UpdateWorkItemSchema>, "projectId" | "workItemId">,
): HacknplanPatchWorkItemInput {
  return {
    ...(input.title ? { title: input.title.trim() } : undefined),
    description: optionalString(input.description),
    isStory: input.isStory,
    estimatedCost: input.estimatedCost,
    importanceLevelId: input.importanceLevelId,
    categoryId: input.categoryId,
    boardId: input.boardId,
    stageId: input.stageId,
    milestoneId: input.milestoneId,
    designElementId: input.designElementId,
    dueDate: optionalString(input.dueDate),
    assignedUserIds: input.assignedUserIds,
    tagIds: input.tagIds,
  } as HacknplanPatchWorkItemInput;
}

function optionalString(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function formatWorkItemDetails(workItem: HacknplanWorkItemDetails): string {
  const lines = [
    `${workItem.title} (#${workItem.workItemId})`,
    workItem.description ? `Description: ${workItem.description}` : undefined,
    workItem.board ? `Board: ${workItem.board.name} (#${workItem.board.boardId})` : undefined,
    workItem.stage ? `Stage: ${workItem.stage.name ?? workItem.stage.status}` : undefined,
    workItem.assignedUsers?.length
      ? `Assignees: ${workItem.assignedUsers.map((entry) => entry.user.name).join(", ")}`
      : undefined,
    workItem.tags?.length ? `Tags: ${workItem.tags.map((tag) => tag.name).join(", ")}` : undefined,
    workItem.dueDate ? `Due: ${workItem.dueDate}` : undefined,
    workItem.closingDate ? `Closed: ${workItem.closingDate}` : undefined,
  ].filter(Boolean);

  return lines.join("\n");
}
