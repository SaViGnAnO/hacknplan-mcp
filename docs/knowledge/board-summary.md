# Board Summary Endpoint

- **API Path:** `GET /v0/projects/{projectId}/boards/{boardId}`
- **Purpose:** Retrieve a board/sprint's metadata (description, milestone link, timeline) so MCP clients can summarize sprint health.
- **Notes:**
  - Requires the numeric `projectId` and `boardId` from HacknPlan.
  - Responses include `startDate`, `dueDate`, and `closingDate`, which are useful for sprint recaps.
  - The endpoint is also used after create/update calls to confirm the final board state.

_Source: [HacknPlan API Introduction – Boards](https://hacknplan.com/docs/api-introduction/#boards)_
