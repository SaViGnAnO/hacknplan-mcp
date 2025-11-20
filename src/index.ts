import "dotenv/config";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { resolveRuntimeConfig } from "./config.js";
import { HacknplanClient } from "./hacknplan/client.js";
import { createServer } from "./server.js";

async function main(): Promise<void> {
  const runtimeConfig = resolveRuntimeConfig(process.argv.slice(2), process.env);
  const hacknplanClient = new HacknplanClient({ apiKey: runtimeConfig.apiKey });

  const server = createServer({
    dependencies: {
      hacknplanClient,
    },
  });
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

main().catch((error) => {
  console.error("Failed to start HacknPlan MCP server", error);
  process.exitCode = 1;
});