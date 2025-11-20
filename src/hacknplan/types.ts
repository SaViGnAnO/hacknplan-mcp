export interface HacknplanWorkItem {
  id: number;
  title: string;
  stage: string;
  assignedTo?: string | null;
  milestoneId?: number | null;
  shortId?: string | null;
  url?: string | null;
  boardName?: string | null;
  dueDate?: string | null;
  closingDate?: string | null;
}

export interface HacknplanListWorkItemsFilters {
  boardId?: number;
  milestoneId?: number;
  categoryId?: number;
  userId?: number;
  stageId?: number;
  importanceLevelId?: number;
  searchTerms?: string;
  offset?: number;
  limit?: number;
  sortField?: "id" | "name" | "duedate" | "updatedate" | "closingdate" | "board" | "designelement" | "stage" | "category" | "importancelevel";
  sortMode?: "asc" | "desc";
}

export type HacknplanId = number | string;

export interface HacknplanUser {
  id: number;
  username: string;
  email: string;
  name: string;
  creationDate: string;
}

export interface HacknplanProjectSummary {
  id: number;
  workspaceId: number;
  name: string;
  description?: string | null;
  generalInfo?: string | null;
  closingDate?: string | null;
  creationDate: string;
  owner: HacknplanUser;
  costMetric: string;
  isDemo: boolean;
  hoursPerDay?: number | null;
  moduleConfig?: unknown;
}

export interface HacknplanProjectBoard {
  projectId: number;
  boardId: number;
  milestoneId?: number | null;
  name: string;
  description?: string | null;
  generalInfo?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  closingDate?: string | null;
  creationDate?: string | null;
  isDefault?: boolean;
}

export type HacknplanBoardSummary = HacknplanProjectBoard;

export type HacknplanStageStatus = "todo" | "in-progress" | "done" | "unknown";

export interface HacknplanProjectStage {
  projectId: number;
  stageId: number;
  name: string;
  status?: HacknplanStageStatus | string | number | null;
  icon?: string | null;
  color?: string | null;
}

export interface HacknplanMilestone {
  projectId: number;
  milestoneId: number;
  name: string;
  generalInfo?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  closingDate?: string | null;
}

export interface HacknplanProjectUser {
  projectId: number;
  user: {
    id: number;
    name: string;
    username?: string | null;
    email?: string | null;
  };
  isAdmin?: boolean;
  isGuest?: boolean;
}

export interface HacknplanProjectTag {
  projectId: number;
  tagId: number;
  name: string;
  color?: string | null;
  icon?: string | null;
}

export interface HacknplanWorkItemDetails {
  projectId: number;
  workItemId: number;
  title: string;
  description?: string | null;
  board?: HacknplanProjectBoard | null;
  stage?: HacknplanProjectStage | null;
  assignedUsers?: HacknplanProjectUser[];
  tags?: HacknplanProjectTag[];
  importanceLevelId?: number | null;
  estimatedCost?: number | null;
  loggedCost?: number | null;
  dueDate?: string | null;
  closingDate?: string | null;
  creationDate?: string | null;
  updateDate?: string | null;
}

export interface HacknplanWorkItemComment {
  projectId: number;
  workItemId: number;
  commentId: number;
  text: string;
  creationDate?: string | null;
  user?: {
    id: number;
    name: string;
  } | null;
}

export interface HacknplanPagedResult<T> {
  totalCount: number;
  offset: number;
  limit: number;
  items: T[];
}

export interface HacknplanCreateWorkItemInput {
  title: string;
  description?: string;
  isStory: boolean;
  estimatedCost: number;
  importanceLevelId: number;
  categoryId?: number;
  boardId?: number;
  stageId?: number;
  milestoneId?: number;
  designElementId?: number;
  assignedUserIds?: number[];
  tagIds?: number[];
  dueDate?: string;
}

export interface HacknplanPatchWorkItemInput {
  title?: string;
  description?: string;
  isStory?: boolean;
  estimatedCost?: number;
  importanceLevelId?: number;
  categoryId?: number;
  boardId?: number;
  stageId?: number;
  milestoneId?: number;
  designElementId?: number;
  dueDate?: string;
  assignedUserIds?: number[];
  tagIds?: number[];
  closingDate?: string | null;
}

export interface HacknplanListBoardsOptions {
  includeClosed?: boolean;
}

export interface HacknplanListMilestonesOptions {
  includeBoards?: boolean;
  includeClosed?: boolean;
}

export interface HacknplanListCommentsOptions {
  offset?: number;
  limit?: number;
}

export interface HacknplanCreateBoardInput {
  name: string;
  description?: string;
  generalInfo?: string;
  startDate?: string;
  dueDate?: string;
  milestoneId?: number;
}

export type HacknplanPatchBoardInput = Partial<HacknplanCreateBoardInput>;

export interface HacknplanCloseBoardInput {
  closeTasks: boolean;
  tasksTargetBoardId?: number;
}

export interface HacknplanCreateMilestoneInput {
  name: string;
  generalInfo?: string;
  startDate?: string;
  dueDate?: string;
}

export type HacknplanPatchMilestoneInput = Partial<HacknplanCreateMilestoneInput>;

export interface HacknplanCloseMilestoneInput {
  closeBoards: boolean;
  boardsTargetMilestoneId?: number;
  closeTasks?: boolean;
  tasksTargetBoardId?: number;
}

export interface HacknplanClientOptions {
  apiKey: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}
