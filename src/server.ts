import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { HacknplanClient } from "./hacknplan/client.js";
import { registerDocumentationResources } from "./resources/documentation.js";
import { registerBoardTools } from "./tools/boards.js";
import { registerGetBoardSummaryTool } from "./tools/getBoardSummary.js";
import { registerListWorkItemsTool } from "./tools/listWorkItems.js";
import { registerMilestoneTools } from "./tools/milestones.js";
import { registerWorkItemAssignmentTools } from "./tools/workItemAssignments.js";
import { registerWorkItemCommentTools } from "./tools/workItemComments.js";
import { registerWorkItemCrudTools } from "./tools/workItemCrud.js";

export interface ServerDependencies {
  readonly hacknplanClient: HacknplanClient;
}

export interface ServerConfig {
  /**
   * Placeholder for future configuration (e.g., injected clients, loggers).
   */
  readonly name?: string;
  readonly version?: string;
  readonly dependencies: ServerDependencies;
}

const DEFAULT_SERVER_METADATA = {
  name: "hacknplan",
  version: "0.1.0",
};

export function createServer(config: ServerConfig): McpServer {
  if (!config?.dependencies?.hacknplanClient) {
    throw new Error("HacknPlan client dependency is required to create the server.");
  }

  const metadata = {
    name: config.name ?? DEFAULT_SERVER_METADATA.name,
    version: config.version ?? DEFAULT_SERVER_METADATA.version,
  };

  const server = new McpServer(metadata);

  const client = config.dependencies.hacknplanClient;

  registerGetBoardSummaryTool(server, client);
  registerListWorkItemsTool(server, client);
  registerBoardTools(server, client);
  registerMilestoneTools(server, client);
  registerWorkItemCrudTools(server, client);
  registerWorkItemCommentTools(server, client);
  registerWorkItemAssignmentTools(server, client);
  registerDocumentationResources(server);

  return server;
}
