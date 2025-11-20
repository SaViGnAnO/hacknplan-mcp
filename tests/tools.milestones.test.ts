import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import type { HacknplanClient } from "../src/hacknplan/client.js";
import { registerMilestoneTools } from "../src/tools/milestones.js";

function createFakeServer() {
  const registerTool = vi.fn();
  const server = { registerTool } as unknown as McpServer;
  return { server, registerTool };
}

describe("registerMilestoneTools", () => {
  it("creates milestones and formats output", async () => {
    const { server, registerTool } = createFakeServer();
    const createMilestone = vi.fn().mockResolvedValue({
      projectId: 1,
      milestoneId: 12,
      name: "Alpha",
      startDate: "2024-01-01",
    });
    const client = {
      listMilestones: vi.fn().mockResolvedValue([]),
      createMilestone,
      patchMilestone: vi.fn(),
      closeMilestone: vi.fn(),
      reopenMilestone: vi.fn(),
    } as unknown as HacknplanClient;

    registerMilestoneTools(server, client);

    const createCall = registerTool.mock.calls.find(([name]) => name === "create_milestone");
    expect(createCall).toBeTruthy();
    const handler = createCall![2] as (args: { projectId: number; name: string; generalInfo?: string }) => Promise<{
      content: Array<{ text: string }>;
    }>;

    const result = await handler({ projectId: 1, name: " Alpha ", generalInfo: "  scope  " });

    expect(result.content[0].text).toContain("Alpha");
    expect(createMilestone).toHaveBeenCalledWith(1, {
      name: "Alpha",
      generalInfo: "scope",
      startDate: undefined,
      dueDate: undefined,
    });
  });

  it("closes milestones with cascade options", async () => {
    const { server, registerTool } = createFakeServer();
    const closeMilestone = vi.fn();
    const client = {
      listMilestones: vi.fn().mockResolvedValue([]),
      createMilestone: vi.fn(),
      patchMilestone: vi.fn(),
      closeMilestone,
      reopenMilestone: vi.fn(),
    } as unknown as HacknplanClient;

    registerMilestoneTools(server, client);

    const closeCall = registerTool.mock.calls.find(([name]) => name === "close_milestone");
    expect(closeCall).toBeTruthy();
    const handler = closeCall![2] as (args: {
      projectId: number;
      milestoneId: number;
      closeBoards: boolean;
      boardsTargetMilestoneId?: number;
      closeTasks?: boolean;
      tasksTargetBoardId?: number;
    }) => Promise<unknown>;

    await handler({
      projectId: 2,
      milestoneId: 5,
      closeBoards: true,
      boardsTargetMilestoneId: 8,
      closeTasks: true,
      tasksTargetBoardId: 15,
    });

    expect(closeMilestone).toHaveBeenCalledWith(2, 5, {
      closeBoards: true,
      boardsTargetMilestoneId: 8,
      closeTasks: true,
      tasksTargetBoardId: 15,
    });
  });
});
