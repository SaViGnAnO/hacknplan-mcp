# Work Items Listing

- **API Path:** `GET /v0/projects/{projectId}/workitems`
- **Purpose:** Enumerate backlog items, tasks, and bugs for a project with filters for board, milestone, stage, user, importance level, and text search.
- **Notes:**
  - Pagination uses `offset` + `limit` (max 100 per call).
  - `sortField`/`sortMode` let you order by due date, updated date, or board grouping before summarizing the response.
  - Responses include stage metadata, board names, due dates, and closing dates which surface sprint health in MCP prompts.

_Source: [HacknPlan API Reference – Work Items](https://hacknplan.com/docs/api-reference/work-items/)_
