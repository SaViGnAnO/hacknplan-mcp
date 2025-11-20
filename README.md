# HacknPlan MCP Server

Node.js Model Context Protocol (MCP) server that surfaces HacknPlan project data plus curated documentation snippets to MCP clients.

## Features

- `get_board_summary` plus `list_work_items` with project-wide filters (board, milestone, stage, assignee, text search).
- Advanced board/sprint tooling: list/create/update/close/reopen boards, and roll unfinished work into follow-up sprints.
- Milestone lifecycle helpers (list/create/update/close/reopen) including cascaded board/task closure controls.
- Work item CRUD: create/update/delete items, fetch details, move stages, toggle completion, and manage comments.
- Assignment & tagging helpers for quickly adding/removing users or tags from a card.
- CLI/API-key validation supporting the `HACKNPLAN_API_KEY` env var or a `--api-key` flag.
- Static documentation resources sourced from `docs/knowledge/` and exposed via `hacknplan-doc://` URIs.

## Prerequisites

- Node.js 20+
- HacknPlan API key stored in `.env` (`HACKNPLAN_API_KEY=...`) or passed at runtime via `--api-key YOUR_KEY`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run build` | Compile TypeScript to `build/`. |
| `npm run start -- --api-key YOUR_KEY` | Launch the MCP server over stdio. |
| `npm run lint` / `npm run lint:fix` | ESLint with the flat config. |
| `npm run format` / `npm run format:check` | Prettier formatting. |
| `npm run test` / `npm run test:watch` | Vitest unit tests (client + tool handlers). |
| `npm run test:live` | Live smoke test against HacknPlan using the API key in `.env`. |
| `npm run typecheck` | TypeScript type-only pass. |

### Live Smoke Test

Use `npm run test:live` to hit the real HacknPlan API with your locally configured `HACKNPLAN_API_KEY`. The script lists every project, picks the first active one (or the first entry if all are closed), then lists boards and selects the first open board to perform read-only checks. Optional overrides:

- `--project-id <id>`: pin the flow to a specific project instead of auto-selecting.
- `--board-id <id>`: target a specific board; defaults to the first open board returned by the API.
- `--limit <n>`: number of work items to fetch (default 5).
- `--include-closed-boards`: allow closed boards when auto-selecting.

The script remains read-only: it lists boards, pulls a handful of work items, fetches the first item's detailed payload, and lists milestones so you can confirm live access without wiring an MCP client.

## Example MCP Configuration

Add the server to your MCP client configuration (e.g., Claude Desktop's `claude_desktop_config.json`) after running `npm run build` once:

```jsonc
{
  "mcpServers": {
    "hacknplan": {
      "command": "npm",
      "args": [
        "run",
        "start",
        "--",
        "--api-key",
        "${env:HACKNPLAN_API_KEY}"
      ],
      "cwd": "d:/Projects/hacknplan-mcp",
      "env": {
        "HACKNPLAN_API_KEY": "your-real-api-key"
      }
    }
  }
}
```

- `command` launches the compiled server via `npm run start`, passing the API key flag expected by `src/config.ts`.
- `cwd` should point at the folder where HacknPlan MCP lives. If you install this code through a VS Code extension or elsewhere, update `cwd` to that location or swap to an explicit `command` such as `node` plus the absolute path to `build/index.js`.
- You can either inline the key in `env` (as above) or rely on an existing system environment variable so long as `HACKNPLAN_API_KEY` is set when the client spawns the server.

## Documentation Provider

Content lives in `docs/knowledge/*.md`. Each file describes a HacknPlan API capability and cites the upstream documentation. During startup the server registers MCP resources (e.g., `hacknplan-doc://board-summary`). Clients can read those URIs to embed helpful API context alongside tool responses.

## Development Flow

1. Install dependencies: `npm install`.
2. Copy `.env.example` (create one) or set `HACKNPLAN_API_KEY` for local testing.
3. Run `npm run build && npm run test && npm run lint` before opening a PR.
4. Update `PLAN.md` as milestones progress and add new knowledge-base snippets when referencing fresh API behavior.
