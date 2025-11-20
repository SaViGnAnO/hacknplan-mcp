import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { KnowledgeDocument } from "../docs/knowledgeBase.js";
import { getKnowledgeDocuments } from "../docs/knowledgeBase.js";

const RESOURCE_SCHEME = "hacknplan-doc";

export function registerDocumentationResources(server: McpServer): void {
  const docs = getKnowledgeDocuments();

  for (const doc of docs) {
    const uri = `${RESOURCE_SCHEME}://${doc.slug}`;

    server.registerResource(
      `docs/${doc.slug}`,
      uri,
      {
        title: doc.title,
        description: doc.description,
        mimeType: "text/markdown",
      },
      async () => buildResourceContent(doc),
    );
  }
}

function buildResourceContent(doc: KnowledgeDocument) {
  return {
    contents: [
      {
        uri: doc.sourceUrl,
        mimeType: "text/markdown",
        text: `${doc.content.trim()}\n\nSource: ${doc.sourceUrl}`,
      },
    ],
  };
}
