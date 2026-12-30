import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";
import * as createModule from "../../src/tools/platform-users/create-a-user/index.js";
import * as deleteModule from "../../src/tools/platform-users/delete-a-user/index.js";
import * as getModule from "../../src/tools/platform-users/get-details-of-a-user/index.js";
import * as ssoModule from "../../src/tools/platform-users/get-sso-url-of-a-user/index.js";
import * as tokenModule from "../../src/tools/platform-users/post-user-token/index.js";
import * as updateModule from "../../src/tools/platform-users/update-a-user/index.js";

const mocks = vi.hoisted(() => ({
  getPlatformApiClient: vi.fn(),
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getPlatformApiClient: mocks.getPlatformApiClient,
}));

type ToolResult = { content: Array<{ type: "text"; text: string }>; structuredContent?: Record<string, unknown> };
type ToolHandler = (input: Record<string, unknown>) => Promise<ToolResult>;

const json = ResponseFormat.JSON;
const userResponse = {
  data: {
    id: 17,
    name: "Ada",
    email: "ada@example.test",
    access_token: "synthetic-access-token",
    pubsub_token: "synthetic-pubsub-token",
    hmac_identifier: "synthetic-hmac-value",
    custom_attributes: { nested: { api_token: "synthetic-nested-token", keep: "safe" } },
  },
  error: undefined,
  response: new Response(null, { status: 200 }),
};
const ssoResponse = {
  data: { url: "https://example.test/sso?access_token=synthetic-sso-token&continue=%2Fapp" },
  error: undefined,
  response: new Response(null, { status: 200 }),
};
const userTokenResponse = {
  data: {
    access_token: "synthetic-user-access-token",
    expiry: 1_900_000_000,
    user: {
      id: 17,
      name: "Ada",
      email: "ada@example.test",
      pubsub_token: "synthetic-nested-pubsub-token",
      hmac_identifier: "synthetic-nested-hmac",
    },
  },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

describe("platform user tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.GET.mockResolvedValue(userResponse);
    mocks.POST.mockImplementation(async (route: string) =>
      route === "/platform/api/v1/users/{id}/token" ? userTokenResponse : userResponse
    );
    mocks.PATCH.mockResolvedValue(userResponse);
    mocks.DELETE.mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    mocks.getPlatformApiClient.mockReturnValue({
      GET: mocks.GET,
      POST: mocks.POST,
      PATCH: mocks.PATCH,
      DELETE: mocks.DELETE,
    });
  });

  it.each([
    {
      module: createModule,
      name: "createAUser",
      method: "POST",
      route: "/platform/api/v1/users",
      input: { name: "Ada", display_name: "Ada", email: "ada@example.test", password: "Synthetic-Pass9!", custom_attributes: { team: "support" }, response_format: json },
      options: { body: { name: "Ada", display_name: "Ada", email: "ada@example.test", password: "Synthetic-Pass9!", custom_attributes: { team: "support" } } },
    },
    {
      module: getModule,
      name: "getDetailsOfAUser",
      method: "GET",
      route: "/platform/api/v1/users/{id}",
      input: { id: 17, response_format: json },
      options: { params: { path: { id: 17 } } },
    },
    {
      module: updateModule,
      name: "updateAUser",
      method: "PATCH",
      route: "/platform/api/v1/users/{id}",
      input: { id: 17, display_name: "Ada L.", response_format: json },
      options: { params: { path: { id: 17 } }, body: { display_name: "Ada L." } },
    },
    {
      module: deleteModule,
      name: "deleteAUser",
      method: "DELETE",
      route: "/platform/api/v1/users/{id}",
      input: { id: 17, response_format: json },
      options: { params: { path: { id: 17 } } },
    },
    {
      module: ssoModule,
      name: "getSsoUrlOfAUser",
      method: "GET",
      route: "/platform/api/v1/users/{id}/login",
      input: { id: 17, response_format: json },
      options: { params: { path: { id: 17 } } },
      response: ssoResponse,
    },
    {
      module: tokenModule,
      name: "postUserToken",
      method: "POST",
      route: "/platform/api/v1/users/{id}/token",
      input: { id: 17, response_format: json },
      options: { params: { path: { id: 17 } } },
      response: userTokenResponse,
    },
  ])("$name uses $method $route with the documented arguments", async ({ module, name, method, route, input, options, response }) => {
    if (response && method === "GET") mocks.GET.mockResolvedValue(response);
    if (response && method === "POST") mocks.POST.mockResolvedValue(response);
    const handler = (module as unknown as Record<string, unknown>)[name];
    expect(typeof handler).toBe("function");
    if (typeof handler !== "function") return;

    const result = await (handler as ToolHandler)(input);
    const request = mocks[method as keyof typeof mocks];
    expect(request).toHaveBeenCalledWith(route, options);
    expect(mocks.getPlatformApiClient).toHaveBeenCalledOnce();
    expect(result.content[0]?.type).toBe("text");
    expect(result.structuredContent).toBeDefined();
    const outputText = JSON.stringify(result);
    for (const sensitiveValue of [
      "synthetic-access-token",
      "synthetic-pubsub-token",
      "synthetic-hmac-value",
      "synthetic-nested-token",
      "synthetic-sso-token",
      "synthetic-user-access-token",
      "synthetic-nested-pubsub-token",
      "synthetic-nested-hmac",
    ]) {
      expect(outputText).not.toContain(sensitiveValue);
    }
  });
});
