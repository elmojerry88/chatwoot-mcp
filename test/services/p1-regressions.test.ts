import { afterEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";
import { createAUser } from "../../src/tools/platform-users/create-a-user/index.js";
import { deleteAnAccountUser } from "../../src/tools/platform-account-users/delete-an-account-user/index.js";
import { withMcpErrorFlag } from "../../src/tools/with-mcp-error-flag.js";
import { initializeChatwootFromEnv } from "../../src/services/runtime-config.js";
import { createChatwootClient, getClient } from "../../src/services/chatwoot-client.js";
import { handleApiError } from "../../src/services/error-handler.js";
import { loginToChatwoot } from "../../src/services/chatwoot-auth.js";
import { deleteTeam } from "../../src/tools/teams/delete-a-team/index.js";

describe("P1 regression fixes", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("turns empty and falsy HTTP failures into errors for every HTTP method", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response("", { status: 500 }))
      .mockResolvedValueOnce(new Response("false", { status: 422 }))
      .mockResolvedValueOnce(new Response("null", { status: 403 }))
      .mockResolvedValueOnce(new Response("synthetic-secret-token", { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    const client = await createChatwootClient({
      baseUrl: "https://chatwoot.example.test",
      apiAccessToken: "synthetic-application-token",
    });

    const emptyFailure = await client.DELETE("/api/v1/accounts/{account_id}/teams/{team_id}", {
      params: { path: { account_id: 9, team_id: 2 } },
    });
    const falseFailure = await client.POST("/api/v1/accounts/{account_id}/teams", {
      params: { path: { account_id: 9 } },
      body: { name: "Synthetic" },
    });
    const nullFailure = await client.GET("/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 9 } },
    });
    const secretFailure = await client.GET("/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 9 } },
    });
    const noContentSuccess = await client.DELETE("/api/v1/accounts/{account_id}/teams/{team_id}", {
      params: { path: { account_id: 9, team_id: 2 } },
    });

    expect(emptyFailure.error).toBeTruthy();
    expect(JSON.stringify(emptyFailure.error)).not.toContain("synthetic-secret-token");
    expect(falseFailure.error).toBeTruthy();
    expect(nullFailure.error).toBeTruthy();
    expect(JSON.stringify(secretFailure.error)).not.toContain("synthetic-secret-token");
    expect(noContentSuccess.error).toBeUndefined();
    expect(noContentSuccess.response?.status).toBe(204);
  });

  it("does not report an empty HTTP 500 as a successful destructive mutation", async () => {
    const fetchMock = vi.fn(async () => new Response("", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    await initializeChatwootFromEnv({
      CHATWOOT_BASE_URL: "https://chatwoot.example.test",
      CHATWOOT_API_TOKEN: "synthetic-application-token",
    });

    const result = await withMcpErrorFlag(deleteTeam)({
      account_id: 9,
      team_id: 2,
      response_format: ResponseFormat.JSON,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.isError).toBe(true);
    expect(result.content[0]?.text).not.toContain("Team deleted successfully");
  });

  it("passes the configured Platform token through the application startup path", async () => {
    const fetchMock = vi.fn(async (request: Request) => {
      expect(request.url).toBe("https://chatwoot.example.test/platform/api/v1/users");
      expect(request.headers.get("Authorization")).toBe("Bearer synthetic-platform-token");
      expect(request.headers.get("api_access_token")).toBeNull();
      return Response.json({ id: 7, name: "Synthetic user" });
    });
    vi.stubGlobal("fetch", fetchMock);

    await initializeChatwootFromEnv({
      CHATWOOT_BASE_URL: "https://chatwoot.example.test",
      CHATWOOT_API_TOKEN: "synthetic-application-token",
      CHATWOOT_PLATFORM_APP_TOKEN: "synthetic-platform-token",
    });
    const result = await createAUser({ name: "Synthetic user", response_format: ResponseFormat.JSON });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.structuredContent).toMatchObject({ id: 7, name: "Synthetic user" });
  });

  it("sends an explicit account-user target with only Platform auth and does not claim deletion on HTTP 200", async () => {
    const fetchMock = vi.fn(async (_request: Request) => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await initializeChatwootFromEnv({
      CHATWOOT_BASE_URL: "https://chatwoot.example.test",
      CHATWOOT_API_TOKEN: "synthetic-application-token",
      CHATWOOT_PLATFORM_APP_TOKEN: "synthetic-platform-token",
    });

    const result = await deleteAnAccountUser({
      account_id: 9,
      user_id: 12,
      confirm_delete: true,
      response_format: ResponseFormat.JSON,
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    const request = fetchMock.mock.calls[0]?.[0];
    expect(request?.method).toBe("DELETE");
    expect(request?.url).toBe("https://chatwoot.example.test/platform/api/v1/accounts/9/account_users?user_id=12");
    expect(request?.headers.get("Authorization")).toBe("Bearer synthetic-platform-token");
    expect(request?.headers.get("api_access_token")).toBeNull();
    expect(result.isError).not.toBe(true);
    expect(result.structuredContent).toMatchObject({ request_accepted: true, deletion_confirmed: false, http_status: 200 });
    expect(JSON.stringify(result)).toMatch(/does not confirm/);
  });

  it("marks tool failures as MCP errors and replaces thrown details with a safe message", async () => {
    const handledError = withMcpErrorFlag(async () => ({
      content: [{ type: "text" as const, text: "Error: Authentication failed." }],
    }));
    const thrownError = withMcpErrorFlag(async () => {
      throw new Error("synthetic-secret-token");
    });

    await expect(handledError()).resolves.toMatchObject({ isError: true });
    const thrown = await thrownError();
    expect(thrown.isError).toBe(true);
    expect(thrown.content[0]?.text).not.toContain("synthetic-secret-token");
    expect(handleApiError(new Error("synthetic-secret-token"))).not.toContain("synthetic-secret-token");
    expect(handleApiError("synthetic-secret-token")).not.toContain("synthetic-secret-token");
  });

  it("does not include an authentication response body in login errors", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("synthetic-secret-token", { status: 401 })));

    await expect(loginToChatwoot("https://chatwoot.example.test", {
      email: "synthetic@example.test",
      password: "synthetic-password",
    })).rejects.toThrow(/401/);
    try {
      await loginToChatwoot("https://chatwoot.example.test", {
        email: "synthetic@example.test",
        password: "synthetic-password",
      });
    } catch (error) {
      expect(String(error)).not.toContain("synthetic-secret-token");
    }
  });

  it("uses the initialized application client only for synthetic requests", async () => {
    const fetchMock = vi.fn(async () => Response.json({ id: 11 }));
    vi.stubGlobal("fetch", fetchMock);
    await initializeChatwootFromEnv({
      CHATWOOT_BASE_URL: "https://chatwoot.example.test",
      CHATWOOT_API_TOKEN: "synthetic-application-token",
    });

    await getClient().GET("/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 9 } },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
