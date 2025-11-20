# Assignments & Tags

- **API Paths:**
  - `POST /v0/projects/{projectId}/workitems/{workItemId}/users`
  - `DELETE /v0/projects/{projectId}/workitems/{workItemId}/users/{userId}`
  - `POST /v0/projects/{projectId}/workitems/{workItemId}/tags`
  - `DELETE /v0/projects/{projectId}/workitems/{workItemId}/tags/{tagId}`
- **Purpose:** Automate collaboration workflows by assigning teammates and toggling tags/labels directly from MCP tools.
- **Notes:**
  - Assignment calls require numeric `userId` values from the project roster endpoint.
  - Tag operations expect project-level tag identifiers; use the tags endpoint to discover available labels before applying them.
  - These helpers complement (but do not replace) the `assignedUserIds`/`tagIds` fields on the PATCH endpoint when bulk updates are easier.

_Source: [HacknPlan API Reference – Work Items](https://hacknplan.com/docs/api-reference/work-items/)_
