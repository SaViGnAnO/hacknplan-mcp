import "dotenv/config";
import { resolveRuntimeConfig } from "../config.js";
import { HacknplanClient } from "../hacknplan/client.js";
import type {
  HacknplanProjectBoard,
  HacknplanProjectSummary,
  HacknplanWorkItem,
} from "../hacknplan/types.js";

interface SmokeArgs {
  projectId?: number;
  boardId?: number;
  limit: number;
  includeClosedBoards: boolean;
}

const DEFAULT_LIMIT = 5;

async function main(): Promise<void> {
  const cliArgs = process.argv.slice(2);
  const runtimeConfig = resolveRuntimeConfig(cliArgs, process.env);
  const smokeArgs = parseSmokeArgs(cliArgs);

  const client = new HacknplanClient({ apiKey: runtimeConfig.apiKey });

  console.log("[Smoke] Fetching available projects...");
  const projects = await client.listProjects();

  if (projects.length === 0) {
    throw new Error("No projects returned by the HacknPlan API.");
  }

  logProjects(projects);
  const targetProject = selectProject(projects, smokeArgs.projectId);
  console.log(`[Smoke] Selected project ${targetProject.name} (#${targetProject.id}).`);

  console.log(`[Smoke] Listing boards for project ${targetProject.id}...`);
  const boards = await client.listBoards(targetProject.id, {
    includeClosed: smokeArgs.includeClosedBoards,
  });

  if (boards.length === 0) {
    throw new Error(`No boards found for project ${targetProject.id}.`);
  }

  logBoards(boards);
  const targetBoard = selectBoard(boards, smokeArgs.boardId);

  console.log(
    `[Smoke] Using board ${targetBoard.name} (#${targetBoard.boardId}) linked to milestone ${targetBoard.milestoneId ?? "n/a"}.`,
  );

  const workItems = await client.listWorkItems(targetProject.id, {
    boardId: targetBoard.boardId,
    limit: smokeArgs.limit,
  });

  console.log(`[Smoke] Retrieved ${workItems.length} work item(s) from board #${targetBoard.boardId}.`);
  logWorkItems(workItems);

  if (workItems.length > 0) {
    const firstItem = workItems[0];
    console.log(
      `[Smoke] Fetching details for work item #${firstItem.id} (${firstItem.title}) to verify detail endpoint...`,
    );
    const details = await client.getWorkItem(targetProject.id, firstItem.id);
    const stageLabel = details.stage?.name ?? details.stage?.status ?? "unknown";
    const assignedNames =
      details.assignedUsers && details.assignedUsers.length > 0
        ? details.assignedUsers.map((entry) => entry.user.name).join(", ")
        : "none";
    console.log(`[Smoke] Work item stage: ${stageLabel}; assigned: ${assignedNames}.`);
  }

  const milestones = await client.listMilestones(targetProject.id, {
    includeBoards: true,
  });
  console.log(`[Smoke] Milestones returned: ${milestones.length}.`);

  console.log("[Smoke] Live HacknPlan API check completed successfully.");
}

function parseSmokeArgs(args: readonly string[]): SmokeArgs {
  const parsed: SmokeArgs = {
    projectId: undefined,
    boardId: undefined,
    limit: DEFAULT_LIMIT,
    includeClosedBoards: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (!arg.startsWith("--")) {
      continue;
    }

    const [flag, inlineValue] = arg.split("=", 2);

    switch (flag) {
      case "--project-id": {
        const { value, consumed } = readValue(args, index, inlineValue);
        parsed.projectId = parsePositiveInt(value, flag);
        index += consumed;
        break;
      }
      case "--board-id": {
        const { value, consumed } = readValue(args, index, inlineValue);
        parsed.boardId = parsePositiveInt(value, flag);
        index += consumed;
        break;
      }
      case "--limit": {
        const { value, consumed } = readValue(args, index, inlineValue);
        parsed.limit = parsePositiveInt(value, flag);
        index += consumed;
        break;
      }
      case "--include-closed-boards": {
        parsed.includeClosedBoards = true;
        break;
      }
      default:
        break;
    }
  }

  if (parsed.limit <= 0) {
    throw new Error("--limit must be a positive integer.");
  }

  return parsed;
}

function logProjects(projects: HacknplanProjectSummary[]): void {
  console.log(`[Smoke] Projects (${projects.length}):
${projects
    .map((project, index) => {
      const closed = project.closingDate ? ` [closed ${project.closingDate}]` : "";
      return `  ${index + 1}. ${project.name} (#${project.id})${closed}`;
    })
    .join("\n")}`);
}

function logBoards(boards: HacknplanProjectBoard[]): void {
  console.log(`[Smoke] Boards (${boards.length}):
${boards
    .map((board, index) => {
      const closed = board.closingDate ? ` [closed ${board.closingDate}]` : "";
      const milestone = board.milestoneId ? ` milestone ${board.milestoneId}` : "";
      return `  ${index + 1}. ${board.name} (#${board.boardId})${milestone}${closed}`;
    })
    .join("\n")}`);
}

function logWorkItems(items: HacknplanWorkItem[]): void {
  if (!items.length) {
    console.log("[Smoke] No work items returned for the selected board.");
    return;
  }

  console.log(`[Smoke] Work items (${items.length}):
${items
    .map((item, index) => {
      const stage = item.stage || "unknown";
      const assignees = item.assignedTo ? ` | ${item.assignedTo}` : "";
      return `  ${index + 1}. ${item.title} (#${item.id}) [${stage}]${assignees}`;
    })
    .join("\n")}`);
}

function selectProject(projects: HacknplanProjectSummary[], requestedId?: number): HacknplanProjectSummary {
  if (requestedId !== undefined) {
    const explicit = projects.find((project) => project.id === requestedId);

    if (!explicit) {
      throw new Error(`Project ${requestedId} was not returned by the API.`);
    }

    return explicit;
  }

  const active = projects.find((project) => !project.closingDate);
  return active ?? projects[0]!;
}

function selectBoard(boards: HacknplanProjectBoard[], requestedId?: number): HacknplanProjectBoard {
  if (requestedId !== undefined) {
    const explicit = boards.find((board) => board.boardId === requestedId);

    if (!explicit) {
      throw new Error(`Board ${requestedId} was not returned by the API.`);
    }

    return explicit;
  }

  const active = boards.find((board) => !board.closingDate);
  return active ?? boards[0]!;
}

function parsePositiveInt(value: string | undefined, flag: string): number {
  if (!value) {
    throw new Error(`${flag} requires a numeric value.`);
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${flag} must be a positive integer.`);
  }

  return parsed;
}

function readValue(
  args: readonly string[],
  index: number,
  inlineValue: string | undefined,
): { value?: string; consumed: number } {
  if (inlineValue !== undefined) {
    return { value: inlineValue, consumed: 0 };
  }

  const nextArg = args[index + 1];

  if (nextArg && !nextArg.startsWith("--")) {
    return { value: nextArg, consumed: 1 };
  }

  return { value: undefined, consumed: 0 };
}

main().catch((error) => {
  console.error("[Smoke] HacknPlan live test failed:", error);
  process.exitCode = 1;
});
