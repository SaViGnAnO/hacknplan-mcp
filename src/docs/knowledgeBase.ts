import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface KnowledgeDocument {
  slug: string;
  title: string;
  description: string;
  sourceUrl: string;
  content: string;
}

const KNOWLEDGE_DIR = path.resolve(
  fileURLToPath(new URL("../../docs/knowledge", import.meta.url)),
);

const KNOWLEDGE_DOCUMENTS: KnowledgeDocument[] = [
  {
    slug: "board-summary",
    title: "HacknPlan Board Summary",
    description: "How to retrieve top-level board metadata (name, description, project type).",
    sourceUrl: "https://hacknplan.com/docs/api-introduction/#boards",
    content: loadMarkdown("board-summary.md"),
  },
  {
    slug: "work-items",
    title: "HacknPlan Work Items",
    description: "Lists work items for a board with filters for stage, assignee, or milestone.",
    sourceUrl: "https://hacknplan.com/docs/api-reference/work-items/",
    content: loadMarkdown("work-items.md"),
  },
  {
    slug: "boards-management",
    title: "Board & Sprint Management",
    description: "Endpoints for listing, creating, updating, closing, and reopening boards/sprints.",
    sourceUrl: "https://hacknplan.com/docs/api-introduction/#boards",
    content: loadMarkdown("boards-management.md"),
  },
  {
    slug: "milestones",
    title: "Milestone Lifecycle",
    description: "How to create/update milestones and cascade close/reopen actions.",
    sourceUrl: "https://hacknplan.com/docs/api-introduction/#milestones",
    content: loadMarkdown("milestones.md"),
  },
  {
    slug: "work-item-crud",
    title: "Work Item CRUD",
    description: "Create/update/delete work items plus stage transitions via PATCH.",
    sourceUrl: "https://hacknplan.com/docs/api-reference/work-items/",
    content: loadMarkdown("work-item-crud.md"),
  },
  {
    slug: "work-item-comments",
    title: "Work Item Comments",
    description: "List/add/update/delete comments on HacknPlan work items.",
    sourceUrl: "https://hacknplan.com/docs/api-reference/work-items/",
    content: loadMarkdown("work-item-comments.md"),
  },
  {
    slug: "assignments-tags",
    title: "Assignments & Tags",
    description: "Endpoints for assigning users and toggling tags on work items.",
    sourceUrl: "https://hacknplan.com/docs/api-reference/work-items/",
    content: loadMarkdown("assignments-tags.md"),
  },
];

export function getKnowledgeDocuments(): KnowledgeDocument[] {
  return KNOWLEDGE_DOCUMENTS;
}

function loadMarkdown(filename: string): string {
  const filePath = path.join(KNOWLEDGE_DIR, filename);
  return readFileSync(filePath, "utf-8");
}
