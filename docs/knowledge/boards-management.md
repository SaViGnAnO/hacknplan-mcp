# Board & Sprint Management

- **API Paths:**
  - `GET /v0/projects/{projectId}/boards`
  - `POST /v0/projects/{projectId}/boards`
  - `PATCH /v0/projects/{projectId}/boards/{boardId}`
  - `POST /v0/projects/{projectId}/boards/{boardId}/closure`
  - `DELETE /v0/projects/{projectId}/boards/{boardId}/closure`
- **Purpose:** Manage sprints/boards end-to-end: list active/closed boards, create new ones, adjust timelines, and close/reopen iterations.
- **Notes:**
  - Closing a board supports `closeTasks` plus `tasksTargetBoardId` to roll unfinished work into the next sprint.
  - `milestoneId` links the board to roadmap milestones so reporting stays aligned.
  - All board operations require the numeric `projectId` and `boardId` values returned by HacknPlan.

_Source: [HacknPlan API – Boards](https://hacknplan.com/docs/api-introduction/#boards)_
