import { z } from "zod";

export const HacknplanProjectBoardSchema = z.object({
  projectId: z.number(),
  boardId: z.number(),
  milestoneId: z.number().nullable().optional(),
  name: z.string(),
  description: z.string().nullable().optional(),
  generalInfo: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  closingDate: z.string().nullable().optional(),
  creationDate: z.string().nullable().optional(),
  isDefault: z.boolean().optional(),
});

export const HacknplanBoardSummarySchema = HacknplanProjectBoardSchema;

export const HacknplanUserSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  name: z.string(),
  creationDate: z.string(),
});

export const HacknplanProjectSchema = z
  .object({
    id: z.number(),
    workspaceId: z.number(),
    name: z.string(),
    description: z.string().nullable().optional(),
    generalInfo: z.string().nullable().optional(),
    closingDate: z.string().nullable().optional(),
    creationDate: z.string(),
    owner: HacknplanUserSchema,
    costMetric: z.string(),
    isDemo: z.boolean(),
    hoursPerDay: z.number().nullable().optional(),
    moduleConfig: z.unknown().optional(),
  })
  .passthrough();


export const HacknplanProjectStageSchema = z.object({
  projectId: z.number(),
  stageId: z.number(),
  name: z.string(),
  status: z.union([z.string(), z.number()]).optional(),
  icon: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
});

export const HacknplanWorkItemSchema = z.object({
  id: z.number(),
  title: z.string(),
  stage: z.string(),
  assignedTo: z.string().nullable().optional(),
  milestoneId: z.number().nullable().optional(),
  shortId: z.string().nullable().optional(),
  url: z.string().url().nullable().optional(),
  boardName: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  closingDate: z.string().nullable().optional(),
});

export const HacknplanWorkItemListSchema = HacknplanWorkItemSchema.array();

export const HacknplanProjectTagSchema = z.object({
  projectId: z.number(),
  tagId: z.number(),
  name: z.string(),
  color: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
});

export const HacknplanProjectUserSchema = z.object({
  projectId: z.number(),
  user: z.object({
    id: z.number(),
    name: z.string(),
    username: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
  }),
  isAdmin: z.boolean().optional(),
  isGuest: z.boolean().optional(),
});

export const HacknplanMilestoneSchema = z.object({
  projectId: z.number(),
  milestoneId: z.number(),
  name: z.string(),
  generalInfo: z.string().nullable().optional(),
  startDate: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  closingDate: z.string().nullable().optional(),
});

export const HacknplanWorkItemDetailsSchema = z.object({
  projectId: z.number(),
  workItemId: z.number(),
  title: z.string(),
  description: z.string().nullable().optional(),
  board: HacknplanProjectBoardSchema.nullable().optional(),
  stage: HacknplanProjectStageSchema.nullable().optional(),
  assignedUsers: HacknplanProjectUserSchema.array().optional(),
  tags: HacknplanProjectTagSchema.array().optional(),
  importanceLevelId: z.number().nullable().optional(),
  estimatedCost: z.number().nullable().optional(),
  loggedCost: z.number().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  closingDate: z.string().nullable().optional(),
  creationDate: z.string().nullable().optional(),
  updateDate: z.string().nullable().optional(),
});

export const HacknplanWorkItemCommentSchema = z.object({
  projectId: z.number(),
  workItemId: z.number(),
  commentId: z.number(),
  text: z.string(),
  creationDate: z.string().nullable().optional(),
  user: z
    .object({
      id: z.number(),
      name: z.string(),
    })
    .nullable()
    .optional(),
});

export const HacknplanPagedResult = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    totalCount: z.number(),
    offset: z.number(),
    limit: z.number(),
    items: z.array(itemSchema),
  });
