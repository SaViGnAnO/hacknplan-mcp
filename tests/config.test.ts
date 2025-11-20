import { describe, expect, it } from "vitest";
import { ApiKeyResolutionError, resolveRuntimeConfig } from "../src/config.js";

describe("resolveRuntimeConfig", () => {
  it("prefers CLI --api-key argument", () => {
    const config = resolveRuntimeConfig(["--api-key", "cli-key"], {});
    expect(config.apiKey).toBe("cli-key");
  });

  it("supports --api-key=value syntax", () => {
    const config = resolveRuntimeConfig(["--api-key=my-key"], {});
    expect(config.apiKey).toBe("my-key");
  });

  it("falls back to env var when CLI not provided", () => {
    const config = resolveRuntimeConfig([], { HACKNPLAN_API_KEY: "env-key" });
    expect(config.apiKey).toBe("env-key");
  });

  it("throws when no API key is found", () => {
    expect(() => resolveRuntimeConfig([], {})).toThrow(ApiKeyResolutionError);
  });

  it("throws when --api-key flag is missing a value", () => {
    expect(() => resolveRuntimeConfig(["--api-key"], {})).toThrow(ApiKeyResolutionError);
  });
});
