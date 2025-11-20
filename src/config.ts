import { z } from "zod";

const API_KEY_ENV = "HACKNPLAN_API_KEY";
const API_KEY_FLAG = "--api-key";

export interface RuntimeConfig {
  readonly apiKey: string;
}

export class ApiKeyResolutionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiKeyResolutionError";
  }
}

const ApiKeySchema = z
  .string()
  .trim()
  .min(
    1,
    "HacknPlan API key is required. Set HACKNPLAN_API_KEY or pass --api-key=<value> when launching the server.",
  );

export function resolveRuntimeConfig(
  args: readonly string[] = process.argv.slice(2),
  env: NodeJS.ProcessEnv = process.env,
): RuntimeConfig {
  const cliKey = extractCliApiKey(args);
  const envKey = env[API_KEY_ENV];
  const apiKey = cliKey ?? envKey;

  if (!apiKey) {
    throw new ApiKeyResolutionError(
      "Missing HacknPlan API key. Provide --api-key=<value> or set HACKNPLAN_API_KEY in your environment.",
    );
  }

  const parsed = ApiKeySchema.safeParse(apiKey);

  if (!parsed.success) {
    throw new ApiKeyResolutionError(parsed.error.issues[0]?.message ?? "Invalid HacknPlan API key.");
  }

  return {
    apiKey: parsed.data,
  };
}

function extractCliApiKey(args: readonly string[]): string | undefined {
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (!arg.startsWith(API_KEY_FLAG)) {
      continue;
    }

    if (arg === API_KEY_FLAG) {
      const valueArg = args[index + 1];

      if (!valueArg || valueArg.startsWith("--")) {
        throw new ApiKeyResolutionError("--api-key flag requires a value (e.g., --api-key YOUR_KEY).");
      }

      return valueArg;
    }

    const [, value] = arg.split("=", 2);

    if (!value) {
      throw new ApiKeyResolutionError("--api-key flag requires a value (e.g., --api-key=YOUR_KEY).");
    }

    return value;
  }

  return undefined;
}
