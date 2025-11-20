# Milestone Lifecycle

- **API Paths:**
  - `GET /v0/projects/{projectId}/milestones`
  - `POST /v0/projects/{projectId}/milestones`
  - `PATCH /v0/projects/{projectId}/milestones/{milestoneId}`
  - `POST /v0/projects/{projectId}/milestones/{milestoneId}/closure`
  - `DELETE /v0/projects/{projectId}/milestones/{milestoneId}/closure`
- **Purpose:** Create roadmap releases, update their timelines, and close or reopen milestones while cascading changes to associated boards/tasks.
- **Notes:**
  - `closeBoards` automatically closes all boards tied to the milestone; pair with `boardsTargetMilestoneId` to roll unfinished boards forward.
  - `closeTasks` plus `tasksTargetBoardId` allows fine-grained control of leftover work (close in place vs. move to a follow-up board).
  - Including `includeBoards=true` in the list call returns which boards are attached to each milestone for richer summaries.

_Source: [HacknPlan API – Milestones](https://hacknplan.com/docs/api-introduction/#milestones)_
