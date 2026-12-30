import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";
import * as createModule from "../../src/tools/platform-account-users/create-an-account-user/index.js";
import * as deleteModule from "../../src/tools/platform-account-users/delete-an-account-user/index.js";
import * as listModule from "../../src/tools/platform-account-users/list-all-account-users/index.js";

const mocks = vi.hoisted(() => ({
  getPlatformApiClient: vi.fn(),
  GET: vi.fn(),
  POST: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getPlatformApiClient: mocks.getPlatformApiClient,
}));

type ToolResult = { content: Array<{ type: "text"; text: string }>; structuredContent?: Record<string, unknown>; isError?: boolean };
type ToolHandler = (input: Record<string, unknown>) => Promise<ToolResult>;

const json = ResponseFormat.JSON;
const listResponse = {
  data: [{ account_id: 3, user_id: 12, role: "administrator", access_token: "synthetic-access-token", pubsub_token: "synthetic-pubsub-token", token: "synthetic-token" }],
  error: undefined,
  response: new Response(null, { status: 200 }),
};
const createResponse = {
  data: { account_id: 3, user_id: 12, role: "administrator", access_token: "synthetic-access-token", pubsub_token: "synthetic-pubsub-token", token: "synthetic-token" },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

describe("platform account user tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.GET.mockResolvedValue(listResponse);
    mocks.POST.mockResolvedValue(createResponse);
    mocks.DELETE.mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    mocks.getPlatformApiClient.mockReturnValue({
      GET: mocks.GET,
      POST: mocks.POST,
      DELETE: mocks.DELETE,
    });
  });

  it.each([
    {
      module: listModule,
      name: "listAllAccountUsers",
      method: "GET",
      route: "/platform/api/v1/accounts/{account_id}/account_users",
      input: { account_id: 3, response_format: json },
      options: { params: { path: { account_id: 3 } } },
    },
    {
      module: createModule,
      name: "createAnAccountUser",
      method: "POST",
      route: "/platform/api/v1/accounts/{account_id}/account_users",
      input: { account_id: 3, user_id: 12, role: "administrator", response_format: json },
      options: { params: { path: { account_id: 3 } }, body: { user_id: 12, role: "administrator" } },
    },
  ])("$name uses $method $route with the documented account scope", async ({ module, name, method, route, input, options }) => {
    const handler = (module as unknown as Record<string, unknown>)[name];
    expect(typeof handler).toBe("function");
    if (typeof handler !== "function") return;

    const result = await (handler as ToolHandler)(input);
    const request = mocks[method as keyof typeof mocks];
    expect(request).toHaveBeenCalledWith(route, options);
    expect(mocks.getPlatformApiClient).toHaveBeenCalledOnce();
    expect(result.content[0]?.type).toBe("text");
    expect(result.structuredContent).toBeDefined();
    expect(JSON.stringify(result)).not.toContain("synthetic-access-token");
    expect(JSON.stringify(result)).not.toContain("synthetic-pubsub-token");
    expect(JSON.stringify(result)).not.toContain("synthetic-token");
  });

  it("requires a positive target user id and explicit destructive confirmation", () => {
    const schema = deleteModule.DeleteAnAccountUserSchema;

    expect(schema.safeParse({ account_id: 3, response_format: json }).success).toBe(false);
    expect(schema.safeParse({ account_id: 3, user_id: 12, response_format: json }).success).toBe(false);
    expect(schema.safeParse({ account_id: 3, user_id: 0, confirm_delete: true, response_format: json }).success).toBe(false);
    expect(schema.safeParse({ account_id: 3, user_id: 12, confirm_delete: true, response_format: json }).success).toBe(true);
  });

  it("fails validation before calling the client if user_id is missing", async () => {
    const result = await deleteModule.deleteAnAccountUser({
      account_id: 3,
      confirm_delete: true,
      response_format: json,
    } as never);

    expect(result.isError).toBe(true);
    expect(result.content[0]?.text).toMatch(/user_id.*positive integer/i);
    expect(mocks.DELETE).not.toHaveBeenCalled();
    expect(mocks.getPlatformApiClient).not.toHaveBeenCalled();
  });

  it("sends only the explicit target through the Platform client and reports 200 without claiming deletion", async () => {
    const result = await deleteModule.deleteAnAccountUser({
      account_id: 3,
      user_id: 12,
      confirm_delete: true,
      response_format: json,
    });

    expect(mocks.DELETE).toHaveBeenCalledWith(
      "/platform/api/v1/accounts/{account_id}/account_users",
      { params: { path: { account_id: 3 }, query: { user_id: 12 } }, parseAs: "text" }
    );
    expect(mocks.getPlatformApiClient).toHaveBeenCalledOnce();
    expect(result.isError).not.toBe(true);
    expect(result.structuredContent).toMatchObject({
      account_id: 3,
      user_id: 12,
      request_accepted: true,
      deletion_confirmed: false,
      http_status: 200,
    });
    expect(result.content[0]?.text).toMatch(/does not confirm.*removed/i);
  });

  it.each([401, 404, 500])("returns HTTP %i as an MCP error without exposing response data", async (status) => {
    mocks.DELETE.mockResolvedValueOnce({
      data: undefined,
      error: { message: "synthetic-secret-token" },
      response: new Response("synthetic-secret-token", { status }),
    });

    const result = await deleteModule.deleteAnAccountUser({
      account_id: 3,
      user_id: 12,
      confirm_delete: true,
      response_format: json,
    });

    expect(result.isError).toBe(true);
    expect(JSON.stringify(result)).not.toContain("synthetic-secret-token");
    expect(result.content[0]?.text).toMatch(/^Error:/);
    expect(result.content[0]?.text).toMatch(status === 401 ? /authentication failed/i : status === 404 ? /not found/i : /server error/i);
  });
});
