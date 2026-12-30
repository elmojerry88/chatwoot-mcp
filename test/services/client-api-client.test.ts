import { afterEach, describe, expect, it, vi } from "vitest";
import { getClientApiClient, initializeClient } from "../../src/services/chatwoot-client.js";

describe("Client API transport", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not send the configured application credential to public Client API routes", async () => {
    const fetchMock = vi.fn(async (_request: Request) =>
      new Response(JSON.stringify({ identifier: "inbox_test", name: "Support" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    await initializeClient({
      baseUrl: "https://chatwoot.example.test",
      apiAccessToken: "synthetic-application-token",
    });
    await getClientApiClient().GET("/public/api/v1/inboxes/{inbox_identifier}", {
      params: { path: { inbox_identifier: "inbox_test" } },
    });

    const request = fetchMock.mock.calls[0]?.[0];
    expect(request).toBeInstanceOf(Request);
    expect(request?.headers.get("api_access_token")).toBeNull();
    expect(request?.headers.get("Authorization")).toBeNull();
  });
});
