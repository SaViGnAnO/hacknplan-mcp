import { describe, expect, it, vi } from "vitest";
import { HacknplanApiError, HacknplanClient } from "../src/hacknplan/client.js";

function jsonResponse(body: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json" },
    ...init,
  });
}

describe("HacknplanClient", () => {
  it("fetches board summaries with the configured API key", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ projectId: 10, boardId: 99, name: "Alpha" }));
    const client = new HacknplanClient({ apiKey: "secret", fetchImpl: fetchMock });

    const summary = await client.getBoardSummary(10, 99);

    expect(summary.name).toBe("Alpha");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const call = fetchMock.mock.calls[0]! as unknown as [RequestInfo | URL, RequestInit];
    const [url, init] = call;
    expect(String(url)).toContain("/projects/10/boards/99");
    const headers = new Headers(init?.headers);
    expect(headers.get("Authorization")).toBe("ApiKey secret");
  });

  it("lists projects so scripts can auto-discover targets", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse([
        {
          id: 1,
          workspaceId: 42,
          name: "Alpha",
          description: null,
          generalInfo: null,
          closingDate: null,
          creationDate: "2024-01-01T00:00:00Z",
          owner: {
            id: 99,
            username: "owner",
            email: "owner@example.com",
            name: "Product Owner",
            creationDate: "2023-06-01T00:00:00Z",
          },
          costMetric: "points",
          isDemo: false,
          hoursPerDay: null,
        },
      ]),
    );
    const client = new HacknplanClient({ apiKey: "secret", fetchImpl: fetchMock });

    const projects = await client.listProjects();

    expect(projects).toHaveLength(1);
    expect(projects[0]?.name).toBe("Alpha");
    const [url] = fetchMock.mock.calls[0]! as unknown as [RequestInfo | URL];
    expect(String(url)).toContain("/v0/projects");
  });

  it("builds query parameters for listWorkItems", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        totalCount: 0,
        offset: 0,
        limit: 25,
        items: [],
      }),
    );
    const client = new HacknplanClient({ apiKey: "secret", fetchImpl: fetchMock });

    await client.listWorkItems(77, {
      boardId: 3,
      milestoneId: 5,
      stageId: 9,
      userId: 12,
      searchTerms: "prototype",
    });

    const [url] = fetchMock.mock.calls[0]! as unknown as [RequestInfo | URL];
    const urlString = String(url);
    expect(urlString).toContain("/projects/77/workitems");
    expect(urlString).toContain("boardId=3");
    expect(urlString).toContain("milestoneId=5");
    expect(urlString).toContain("stageId=9");
    expect(urlString).toContain("userId=12");
    expect(urlString).toContain("searchTerms=prototype");
  });

  it("throws HacknplanApiError when the API returns an error", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ message: "nope" }, { status: 401 }));
    const client = new HacknplanClient({ apiKey: "secret", fetchImpl: fetchMock });

    await expect(client.getBoardSummary(1, 1)).rejects.toBeInstanceOf(HacknplanApiError);
  });
});
