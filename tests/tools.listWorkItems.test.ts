import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import type { HacknplanClient } from "../src/hacknplan/client.js";
import type { HacknplanWorkItem } from "../src/hacknplan/types.js";
import { registerListWorkItemsTool } from "../src/tools/listWorkItems.js";

function createFakeServer() {
  const registerTool = vi.fn();
  const server = { registerTool } as unknown as McpServer;
  return { server, registerTool };
}

describe("registerListWorkItemsTool", () => {
  it("lists formatted work items with filters", async () => {
    const items: HacknplanWorkItem[] = [
      {
        id: 11,
        title: "Gameplay prototype",
        stage: "in-progress",
        assignedTo: "dev",
        milestoneId: 7,
        boardName: "Sprint 1",
        dueDate: "2025-01-05",
      },
      {
        id: 12,
        title: "QA pass",
        stage: "testing",
        boardName: "Sprint 1",
      },
    ];

    const client = {
      listWorkItems: vi.fn().mockResolvedValue(items),
    } as unknown as HacknplanClient;

    const { server, registerTool } = createFakeServer();
    registerListWorkItemsTool(server, client);

    const callback = registerTool.mock.calls[0][2] as (
      args: {
        projectId: number;
        boardId?: number;
        milestoneId?: number;
        stageId?: number;
        importanceLevelId?: number;
      },
    ) => Promise<unknown>;

    const result = (await callback({
      projectId: 99,
      boardId: 1,
      milestoneId: 15,
      stageId: 7,
      importanceLevelId: 3,
    })) as { content: Array<{ text: string }> };

    expect(result.content[0].text).toContain("Found 2 work item(s)");
    expect(result.content[0].text).toContain("Gameplay prototype");
    expect(result.content[0].text).toContain("Sprint 1");
    expect(client.listWorkItems).toHaveBeenCalledWith(99, {
      boardId: 1,
      milestoneId: 15,
      categoryId: undefined,
      userId: undefined,
      stageId: 7,
      importanceLevelId: 3,
      offset: undefined,
      limit: undefined,
      sortField: undefined,
      sortMode: undefined,
      searchTerms: undefined,
    });
  });
});
