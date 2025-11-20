import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { describe, expect, it, vi } from "vitest";
import type { HacknplanClient } from "../src/hacknplan/client.js";
import { registerWorkItemAssignmentTools } from "../src/tools/workItemAssignments.js";

function createFakeServer() {
  const registerTool = vi.fn();
  const server = { registerTool } as unknown as McpServer;
  return { server, registerTool };
}

describe("registerWorkItemAssignmentTools", () => {
  it("assigns and unassigns users", async () => {
    const { server, registerTool } = createFakeServer();
    const assignUserToWorkItem = vi.fn();
    const unassignUserFromWorkItem = vi.fn();
    const addTagToWorkItem = vi.fn();
    const removeTagFromWorkItem = vi.fn();
    const client = {
      assignUserToWorkItem,
      unassignUserFromWorkItem,
      addTagToWorkItem,
      removeTagFromWorkItem,
    } as unknown as HacknplanClient;

    registerWorkItemAssignmentTools(server, client);

    const assignCall = registerTool.mock.calls.find(([name]) => name === "assign_work_item_user");
    const unassignCall = registerTool.mock.calls.find(([name]) => name === "unassign_work_item_user");
    const addTagCall = registerTool.mock.calls.find(([name]) => name === "add_work_item_tag");
    const removeTagCall = registerTool.mock.calls.find(([name]) => name === "remove_work_item_tag");

    const assignHandler = assignCall![2] as (args: { projectId: number; workItemId: number; userId: number }) => Promise<unknown>;
    const unassignHandler = unassignCall![2] as (args: { projectId: number; workItemId: number; userId: number }) => Promise<unknown>;
    const addTagHandler = addTagCall![2] as (args: { projectId: number; workItemId: number; tagId: number }) => Promise<unknown>;
    const removeTagHandler = removeTagCall![2] as (args: { projectId: number; workItemId: number; tagId: number }) => Promise<unknown>;

    await assignHandler({ projectId: 1, workItemId: 2, userId: 3 });
    await unassignHandler({ projectId: 1, workItemId: 2, userId: 3 });
    await addTagHandler({ projectId: 1, workItemId: 2, tagId: 4 });
    await removeTagHandler({ projectId: 1, workItemId: 2, tagId: 4 });

    expect(assignUserToWorkItem).toHaveBeenCalledWith(1, 2, 3);
    expect(unassignUserFromWorkItem).toHaveBeenCalledWith(1, 2, 3);
    expect(addTagToWorkItem).toHaveBeenCalledWith(1, 2, 4);
    expect(removeTagFromWorkItem).toHaveBeenCalledWith(1, 2, 4);
  });
});
