import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import type { HacknplanClient } from "../src/hacknplan/client.js";
import { registerGetBoardSummaryTool } from "../src/tools/getBoardSummary.js";

function createFakeServer() {
  const registerTool = vi.fn();
  const server = { registerTool } as unknown as McpServer;
  return { server, registerTool };
}

describe("registerGetBoardSummaryTool", () => {
  it("registers the tool and formats board data", async () => {
    const { server, registerTool } = createFakeServer();
    const client = {
      getBoardSummary: vi.fn().mockResolvedValue({
        projectId: 9,
        boardId: 42,
        name: "Roadmap",
        description: "Project plan",
        dueDate: "2025-12-01",
      }),
    } as unknown as HacknplanClient;

    registerGetBoardSummaryTool(server, client);

    expect(registerTool).toHaveBeenCalledTimes(1);
    const callback = registerTool.mock.calls[0][2] as (args: { projectId: number; boardId: number }) => Promise<unknown>;
    const result = (await callback({ projectId: 9, boardId: 42 })) as { content: Array<{ text: string }> };

    expect(result.content[0].text).toContain("Roadmap");
    expect(result.content[0].text).toContain("Project plan");
    expect(result.content[0].text).toContain("2025-12-01");
    expect(client.getBoardSummary).toHaveBeenCalledWith(9, 42);
  });
});
