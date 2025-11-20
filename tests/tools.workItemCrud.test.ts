import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import type { HacknplanClient } from "../src/hacknplan/client.js";
import { registerWorkItemCrudTools } from "../src/tools/workItemCrud.js";

function createFakeServer() {
  const registerTool = vi.fn();
  const server = { registerTool } as unknown as McpServer;
  return { server, registerTool };
}

describe("registerWorkItemCrudTools", () => {
  it("creates work items", async () => {
    const { server, registerTool } = createFakeServer();
    const createWorkItem = vi.fn().mockResolvedValue({ workItemId: 9, title: "Story" });
    const client = {
      getWorkItem: vi.fn(),
      createWorkItem,
      patchWorkItem: vi.fn(),
      deleteWorkItem: vi.fn(),
    } as unknown as HacknplanClient;

    registerWorkItemCrudTools(server, client);

    const createCall = registerTool.mock.calls.find(([name]) => name === "create_work_item");
    expect(createCall).toBeTruthy();
    const handler = createCall![2] as (args: {
      projectId: number;
      title: string;
      isStory: boolean;
      estimatedCost: number;
      importanceLevelId: number;
      description?: string;
    }) => Promise<{ content: Array<{ text: string }> }>;

    await handler({
      projectId: 3,
      title: "  Story  ",
      isStory: true,
      estimatedCost: 5,
      importanceLevelId: 2,
      description: "  desc  ",
    });

    expect(createWorkItem).toHaveBeenCalledWith(3, {
      title: "Story",
      description: "desc",
      isStory: true,
      estimatedCost: 5,
      importanceLevelId: 2,
      categoryId: undefined,
      boardId: undefined,
      stageId: undefined,
      milestoneId: undefined,
      designElementId: undefined,
      assignedUserIds: undefined,
      tagIds: undefined,
      dueDate: undefined,
    });
  });

  it("sets completion timestamps", async () => {
    const { server, registerTool } = createFakeServer();
    const patchWorkItem = vi.fn();
    const client = {
      getWorkItem: vi.fn(),
      createWorkItem: vi.fn(),
      patchWorkItem,
      deleteWorkItem: vi.fn(),
    } as unknown as HacknplanClient;

    registerWorkItemCrudTools(server, client);

    const completionCall = registerTool.mock.calls.find(([name]) => name === "set_work_item_completion");
    expect(completionCall).toBeTruthy();
    const handler = completionCall![2] as (args: { projectId: number; workItemId: number; completed: boolean }) => Promise<unknown>;

    await handler({ projectId: 1, workItemId: 55, completed: true });

    const payload = patchWorkItem.mock.calls[0][2] as { closingDate: string | null };
    expect(patchWorkItem).toHaveBeenCalledWith(1, 55, payload);
    expect(payload.closingDate).toMatch(/T/);
  });
});
