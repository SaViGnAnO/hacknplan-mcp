# Work Item Comments

- **API Paths:**
  - `GET /v0/projects/{projectId}/workitems/{workItemId}/comments`
  - `POST /v0/projects/{projectId}/workitems/{workItemId}/comments`
  - `PUT /v0/projects/{projectId}/workitems/{workItemId}/comments/{commentId}`
  - `DELETE /v0/projects/{projectId}/workitems/{workItemId}/comments/{commentId}`
- **Purpose:** Provide conversation history for backlog items, allowing MCP workflows to quote discussions or add updates directly from the assistant.
- **Notes:**
  - Pagination mirrors other list endpoints via `offset` and `limit`.
  - Comment payloads only require the `text` body; user identity is inferred from the API key's account.
  - Use PUT to edit typos or clarifications without creating duplicate notifications.

_Source: [HacknPlan API – Work Item Comments](https://hacknplan.com/docs/api-reference/work-items/)_
