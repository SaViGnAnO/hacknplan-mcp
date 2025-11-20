import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import type { HacknplanClient } from "../src/hacknplan/client.js";
import { registerWorkItemCommentTools } from "../src/tools/workItemComments.js";

function createFakeServer() {
  const registerTool = vi.fn();
  const server = { registerTool } as unknown as McpServer;
  return { server, registerTool };
}

describe("registerWorkItemCommentTools", () => {
  it("lists comments", async () => {
    const { server, registerTool } = createFakeServer();
    const listWorkItemComments = vi.fn().mockResolvedValue({
      totalCount: 1,
      offset: 0,
      limit: 50,
      items: [
        {
          projectId: 1,
          workItemId: 2,
          commentId: 3,
          text: "Looks good",
          user: { id: 5, name: "Sam" },
        },
      ],
    });
    const client = {
      listWorkItemComments,
      addWorkItemComment: vi.fn(),
      updateWorkItemComment: vi.fn(),
      deleteWorkItemComment: vi.fn(),
    } as unknown as HacknplanClient;

    registerWorkItemCommentTools(server, client);

    const listCall = registerTool.mock.calls.find(([name]) => name === "list_work_item_comments");
    expect(listCall).toBeTruthy();
    const handler = listCall![2] as (args: { projectId: number; workItemId: number }) => Promise<{
      content: Array<{ text: string }>;
    }>;

    const result = await handler({ projectId: 1, workItemId: 2 });

    expect(result.content[0].text).toContain("Looks good");
    expect(listWorkItemComments).toHaveBeenCalledWith(1, 2, { offset: undefined, limit: undefined });
  });

  it("adds comments", async () => {
    const { server, registerTool } = createFakeServer();
    const addWorkItemComment = vi.fn().mockResolvedValue({ commentId: 5, user: { id: 1, name: "Pat" } });
    const client = {
      listWorkItemComments: vi.fn(),
      addWorkItemComment,
      updateWorkItemComment: vi.fn(),
      deleteWorkItemComment: vi.fn(),
    } as unknown as HacknplanClient;

    registerWorkItemCommentTools(server, client);

    const addCall = registerTool.mock.calls.find(([name]) => name === "add_work_item_comment");
    expect(addCall).toBeTruthy();
    const handler = addCall![2] as (args: { projectId: number; workItemId: number; text: string }) => Promise<unknown>;

    await handler({ projectId: 7, workItemId: 8, text: "  hello  " });

    expect(addWorkItemComment).toHaveBeenCalledWith(7, 8, "hello");
  });
});
