import { z } from "zod";
import {
  HacknplanBoardSummarySchema,
  HacknplanMilestoneSchema,
  HacknplanPagedResult,
  HacknplanProjectSchema,
  HacknplanProjectBoardSchema,
  HacknplanWorkItemCommentSchema,
  HacknplanWorkItemDetailsSchema,
} from "./schemas.js";
import type {
  HacknplanBoardSummary,
  HacknplanClientOptions,
  HacknplanCloseBoardInput,
  HacknplanCloseMilestoneInput,
  HacknplanCreateBoardInput,
  HacknplanCreateMilestoneInput,
  HacknplanCreateWorkItemInput,
  HacknplanListBoardsOptions,
  HacknplanListCommentsOptions,
  HacknplanListMilestonesOptions,
  HacknplanListWorkItemsFilters,
  HacknplanMilestone,
  HacknplanPagedResult as HacknplanPagedResultType,
  HacknplanPatchBoardInput,
  HacknplanPatchMilestoneInput,
  HacknplanPatchWorkItemInput,
  HacknplanProjectSummary,
  HacknplanProjectBoard,
  HacknplanWorkItem,
  HacknplanWorkItemComment,
  HacknplanWorkItemDetails,
} from "./types.js";

const DEFAULT_BASE_URL = "https://api.hacknplan.com/v0/";

const WorkItemDetailsPagedSchema = HacknplanPagedResult(HacknplanWorkItemDetailsSchema);
const WorkItemCommentsPagedSchema = HacknplanPagedResult(HacknplanWorkItemCommentSchema);

export class HacknplanApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "HacknplanApiError";
  }
}

export class HacknplanClient {
  private readonly fetchImpl: typeof fetch;
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(options: HacknplanClientOptions) {
    if (!options.apiKey || !options.apiKey.trim()) {
      throw new Error("HacknPlan API key is required to instantiate the client.");
    }

    this.apiKey = options.apiKey.trim();
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.baseUrl = ensureTrailingSlash(options.baseUrl ?? DEFAULT_BASE_URL);
  }

  async listProjects(): Promise<HacknplanProjectSummary[]> {
    return this.get("projects", z.array(HacknplanProjectSchema));
  }

  async getBoardSummary(projectId: number, boardId: number): Promise<HacknplanBoardSummary> {
    const path = `/projects/${projectId}/boards/${boardId}`;
    return this.get(path, HacknplanBoardSummarySchema);
  }

  async listBoards(projectId: number, options: HacknplanListBoardsOptions = {}): Promise<HacknplanProjectBoard[]> {
    const params = new URLSearchParams();

    if (options.includeClosed) {
      params.set("includeClosed", "true");
    }

    const query = params.toString();
    const path = `/projects/${projectId}/boards${query ? `?${query}` : ""}`;

    return this.get(path, z.array(HacknplanProjectBoardSchema));
  }

  async createBoard(projectId: number, input: HacknplanCreateBoardInput): Promise<HacknplanProjectBoard> {
    return this.post(`/projects/${projectId}/boards`, HacknplanProjectBoardSchema, input);
  }

  async patchBoard(
    projectId: number,
    boardId: number,
    input: HacknplanPatchBoardInput,
  ): Promise<HacknplanProjectBoard> {
    return this.patch(`/projects/${projectId}/boards/${boardId}`, HacknplanProjectBoardSchema, input);
  }

  async closeBoard(projectId: number, boardId: number, input: HacknplanCloseBoardInput): Promise<void> {
    await this.post(`/projects/${projectId}/boards/${boardId}/closure`, z.void(), input);
  }

  async reopenBoard(projectId: number, boardId: number): Promise<void> {
    await this.delete(`/projects/${projectId}/boards/${boardId}/closure`, z.void());
  }

  async listMilestones(
    projectId: number,
    options: HacknplanListMilestonesOptions = {},
  ): Promise<HacknplanMilestone[]> {
    const params = new URLSearchParams();

    if (options.includeBoards) {
      params.set("includeBoards", "true");
    }

    if (options.includeClosed) {
      params.set("includeClosed", "true");
    }

    const query = params.toString();
    const path = `/projects/${projectId}/milestones${query ? `?${query}` : ""}`;

    return this.get(path, z.array(HacknplanMilestoneSchema));
  }

  async createMilestone(projectId: number, input: HacknplanCreateMilestoneInput): Promise<HacknplanMilestone> {
    return this.post(`/projects/${projectId}/milestones`, HacknplanMilestoneSchema, input);
  }

  async patchMilestone(
    projectId: number,
    milestoneId: number,
    input: HacknplanPatchMilestoneInput,
  ): Promise<HacknplanMilestone> {
    return this.patch(`/projects/${projectId}/milestones/${milestoneId}`, HacknplanMilestoneSchema, input);
  }

  async closeMilestone(
    projectId: number,
    milestoneId: number,
    input: HacknplanCloseMilestoneInput,
  ): Promise<void> {
    await this.post(`/projects/${projectId}/milestones/${milestoneId}/closure`, z.void(), input);
  }

  async reopenMilestone(projectId: number, milestoneId: number): Promise<void> {
    await this.delete(`/projects/${projectId}/milestones/${milestoneId}/closure`, z.void());
  }

  async listWorkItems(
    projectId: number,
    filters: HacknplanListWorkItemsFilters = {},
  ): Promise<HacknplanWorkItem[]> {
    const params = new URLSearchParams();

    if (filters.boardId !== undefined) params.set("boardId", String(filters.boardId));
    if (filters.milestoneId !== undefined) params.set("milestoneId", String(filters.milestoneId));
    if (filters.categoryId !== undefined) params.set("categoryId", String(filters.categoryId));
    if (filters.userId !== undefined) params.set("userId", String(filters.userId));
    if (filters.stageId !== undefined) params.set("stageId", String(filters.stageId));
    if (filters.importanceLevelId !== undefined)
      params.set("importanceLevelId", String(filters.importanceLevelId));
    if (filters.searchTerms) params.set("searchTerms", filters.searchTerms);
    if (filters.offset !== undefined) params.set("offset", String(filters.offset));
    if (filters.limit !== undefined) params.set("limit", String(filters.limit));
    if (filters.sortField) params.set("sortField", filters.sortField);
    if (filters.sortMode) params.set("sortMode", filters.sortMode);

    const query = params.toString();
    const path = `/projects/${projectId}/workitems${query ? `?${query}` : ""}`;

    const response = await this.get(path, WorkItemDetailsPagedSchema);
    return response.items.map((item) => this.summarizeWorkItem(item));
  }

  async getWorkItem(projectId: number, workItemId: number): Promise<HacknplanWorkItemDetails> {
    return this.get(`/projects/${projectId}/workitems/${workItemId}`, HacknplanWorkItemDetailsSchema);
  }

  async createWorkItem(projectId: number, input: HacknplanCreateWorkItemInput): Promise<HacknplanWorkItemDetails> {
    return this.post(`/projects/${projectId}/workitems`, HacknplanWorkItemDetailsSchema, input);
  }

  async patchWorkItem(
    projectId: number,
    workItemId: number,
    input: HacknplanPatchWorkItemInput,
  ): Promise<HacknplanWorkItemDetails> {
    return this.patch(`/projects/${projectId}/workitems/${workItemId}`, HacknplanWorkItemDetailsSchema, input);
  }

  async deleteWorkItem(projectId: number, workItemId: number): Promise<void> {
    await this.delete(`/projects/${projectId}/workitems/${workItemId}`, z.void());
  }

  async listWorkItemComments(
    projectId: number,
    workItemId: number,
    options: HacknplanListCommentsOptions = {},
  ): Promise<HacknplanPagedResultType<HacknplanWorkItemComment>> {
    const params = new URLSearchParams();
    if (options.offset !== undefined) params.set("offset", String(options.offset));
    if (options.limit !== undefined) params.set("limit", String(options.limit));

    const query = params.toString();
    const path = `/projects/${projectId}/workitems/${workItemId}/comments${query ? `?${query}` : ""}`;

    return this.get(path, WorkItemCommentsPagedSchema);
  }

  async addWorkItemComment(
    projectId: number,
    workItemId: number,
    text: string,
  ): Promise<HacknplanWorkItemComment> {
    return this.post(`/projects/${projectId}/workitems/${workItemId}/comments`, HacknplanWorkItemCommentSchema, {
      text,
    });
  }

  async updateWorkItemComment(
    projectId: number,
    workItemId: number,
    commentId: number,
    text: string,
  ): Promise<HacknplanWorkItemComment> {
    return this.put(
      `/projects/${projectId}/workitems/${workItemId}/comments/${commentId}`,
      HacknplanWorkItemCommentSchema,
      { text },
    );
  }

  async deleteWorkItemComment(projectId: number, workItemId: number, commentId: number): Promise<void> {
    await this.delete(`/projects/${projectId}/workitems/${workItemId}/comments/${commentId}`, z.void());
  }

  async assignUserToWorkItem(projectId: number, workItemId: number, userId: number): Promise<void> {
    await this.post(`/projects/${projectId}/workitems/${workItemId}/users`, z.void(), { userId });
  }

  async unassignUserFromWorkItem(projectId: number, workItemId: number, userId: number): Promise<void> {
    await this.delete(`/projects/${projectId}/workitems/${workItemId}/users/${userId}`, z.void());
  }

  async addTagToWorkItem(projectId: number, workItemId: number, tagId: number): Promise<void> {
    await this.post(`/projects/${projectId}/workitems/${workItemId}/tags`, z.void(), { tagId });
  }

  async removeTagFromWorkItem(projectId: number, workItemId: number, tagId: number): Promise<void> {
    await this.delete(`/projects/${projectId}/workitems/${workItemId}/tags/${tagId}`, z.void());
  }

  private async get<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    return this.request(path, schema, { method: "GET" });
  }

  private async post<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return this.request(path, schema, this.buildJsonInit("POST", body));
  }

  private async put<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return this.request(path, schema, this.buildJsonInit("PUT", body));
  }

  private async patch<T>(path: string, schema: z.ZodType<T>, body?: unknown): Promise<T> {
    return this.request(path, schema, this.buildJsonInit("PATCH", body));
  }

  private async delete<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    return this.request(path, schema, { method: "DELETE" });
  }

  private buildJsonInit(method: string, body?: unknown): RequestInit {
    const init: RequestInit = { method };

    if (body !== undefined) {
      init.body = JSON.stringify(body);
      init.headers = { "Content-Type": "application/json" };
    }

    return init;
  }

  private async request<T>(path: string, schema: z.ZodType<T>, init: RequestInit): Promise<T> {
    const url = this.buildUrl(path);
    const headers = new Headers(init.headers ?? {});

    headers.set("Accept", "application/json");
    headers.set("Authorization", `ApiKey ${this.apiKey}`);

    const response = await this.fetchImpl(url, {
      ...init,
      headers,
    });

    const bodyText = await response.text();
    const trimmed = bodyText.trim();
    const hasBody = trimmed.length > 0;
    const jsonBody = hasBody ? this.safeParseJson(trimmed) : undefined;

    if (!response.ok) {
      throw new HacknplanApiError(
        `HacknPlan API request failed with status ${response.status}`,
        response.status,
        hasBody ? jsonBody ?? trimmed : undefined,
      );
    }

    if (hasBody && jsonBody === undefined) {
      throw new HacknplanApiError(
        "HacknPlan API response was not valid JSON",
        response.status,
        bodyText,
      );
    }

    return schema.parse(hasBody ? jsonBody : undefined);
  }

  private summarizeWorkItem(item: HacknplanWorkItemDetails): HacknplanWorkItem {
    const assignedNames = item.assignedUsers?.map((user) => user.user.name).filter(Boolean) ?? [];
    const stageName = item.stage?.name?.trim();
    const rawStatus = item.stage?.status;
    const fallbackStage =
      typeof rawStatus === "string"
        ? rawStatus
        : typeof rawStatus === "number"
          ? String(rawStatus)
          : undefined;

    return {
      id: item.workItemId,
      title: item.title,
      stage: stageName || fallbackStage || "unknown",
      assignedTo: assignedNames.length ? assignedNames.join(", ") : undefined,
      milestoneId: item.board?.milestoneId ?? null,
      shortId: undefined,
      url: undefined,
      boardName: item.board?.name ?? null,
      dueDate: item.dueDate ?? null,
      closingDate: item.closingDate ?? null,
    };
  }

  private buildUrl(path: string): URL {
    const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
    return new URL(normalizedPath, this.baseUrl);
  }

  private safeParseJson(payload: string): unknown | undefined {
    try {
      return JSON.parse(payload);
    } catch {
      return undefined;
    }
  }
}

function ensureTrailingSlash(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}
