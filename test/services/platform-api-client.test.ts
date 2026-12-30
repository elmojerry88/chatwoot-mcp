import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getPlatformApiClient,
  initializeClient,
} from "../../src/services/chatwoot-client.js";

describe("Platform API transport", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends only the separate Platform App bearer token", async () => {
    const fetchMock = vi.fn(async (_request: Request) =>
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await initializeClient({
      baseUrl: "https://chatwoot.example.test",
      apiAccessToken: "synthetic-account-token",
      platformAppToken: "synthetic-platform-token",
    });
    await getPlatformApiClient().GET("/platform/api/v1/agent_bots");

    const request = fetchMock.mock.calls[0]?.[0];
    expect(request).toBeInstanceOf(Request);
    expect(request?.headers.get("Authorization")).toBe("Bearer synthetic-platform-token");
    expect(request?.headers.get("api_access_token")).toBeNull();
  });

  it("fails closed when the Platform App token is not configured", async () => {
    await initializeClient({
      baseUrl: "https://chatwoot.example.test",
      apiAccessToken: "synthetic-account-token",
    });

    expect(() => getPlatformApiClient()).toThrow("CHATWOOT_PLATFORM_APP_TOKEN");
  });
});
