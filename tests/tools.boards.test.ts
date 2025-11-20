import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import type { HacknplanClient } from "../src/hacknplan/client.js";
import { registerBoardTools } from "../src/tools/boards.js";

function createFakeServer() {
  const registerTool = vi.fn();
  const server = { registerTool } as unknown as McpServer;
  return { server, registerTool };
}

describe("registerBoardTools", () => {
  it("creates boards with trimmed fields", async () => {
    const { server, registerTool } = createFakeServer();
    const createBoard = vi.fn();
    const client = {
      listBoards: vi.fn().mockResolvedValue([]),
      createBoard,
      patchBoard: vi.fn(),
      closeBoard: vi.fn(),
      reopenBoard: vi.fn(),
    } as unknown as HacknplanClient;
    createBoard.mockResolvedValue({
      projectId: 7,
      boardId: 3,
      name: "Sprint Alpha",
    });

    registerBoardTools(server, client);

    const createCall = registerTool.mock.calls.find(([name]) => name === "create_board");
    expect(createCall).toBeTruthy();
    const handler = createCall![2] as (args: {
      projectId: number;
      name: string;
      description?: string;
    }) => Promise<{ content: Array<{ text: string }> }>;

    const result = await handler({ projectId: 7, name: " Sprint Alpha ", description: "  Ship MVP  " });

    expect(result.content[0].text).toContain("Sprint Alpha");
    expect(createBoard).toHaveBeenCalledWith(7, {
      name: "Sprint Alpha",
      description: "Ship MVP",
      generalInfo: undefined,
      startDate: undefined,
      dueDate: undefined,
      milestoneId: undefined,
    });
  });

  it("closes boards and passes rollover instructions", async () => {
    const { server, registerTool } = createFakeServer();
    const closeBoard = vi.fn();
    const client = {
      listBoards: vi.fn().mockResolvedValue([]),
      createBoard: vi.fn(),
      patchBoard: vi.fn(),
      closeBoard,
      reopenBoard: vi.fn(),
    } as unknown as HacknplanClient;

    registerBoardTools(server, client);

    const closeCall = registerTool.mock.calls.find(([name]) => name === "close_board");
    expect(closeCall).toBeTruthy();
    const handler = closeCall![2] as (args: {
      projectId: number;
      boardId: number;
      closeTasks: boolean;
      tasksTargetBoardId?: number;
    }) => Promise<{ content: Array<{ text: string }> }>;

    await handler({ projectId: 2, boardId: 5, closeTasks: true, tasksTargetBoardId: 9 });

    expect(closeBoard).toHaveBeenCalledWith(2, 5, {
      closeTasks: true,
      tasksTargetBoardId: 9,
    });
  });
});
