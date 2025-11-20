# Work Item CRUD & Stage Transitions

- **API Paths:**
  - `POST /v0/projects/{projectId}/workitems`
  - `PATCH /v0/projects/{projectId}/workitems/{workItemId}`
  - `DELETE /v0/projects/{projectId}/workitems/{workItemId}`
- **Purpose:** Create backlog stories/tasks, move items across boards/stages, update estimates, and delete obsolete work.
- **Notes:**
  - `stageId`, `boardId`, `milestoneId`, and `dueDate` can all be updated via the PATCH endpoint.
  - Setting `closingDate` (`PATCH`) closes or reopens a work item; use ISO-8601 timestamps.
  - `assignedUserIds` and `tagIds` can be edited via PATCH when bulk-updating cards alongside dedicated assignment endpoints.

_Source: [HacknPlan API Reference – Work Items](https://hacknplan.com/docs/api-reference/work-items/)_
