import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../../src/constants.js";
import * as createModule from "../../../src/tools/webhooks/create-a-webhook/index.js";
import * as deleteModule from "../../../src/tools/webhooks/delete-a-webhook/index.js";
import * as listModule from "../../../src/tools/webhooks/list-all-webhooks/index.js";
import * as updateModule from "../../../src/tools/webhooks/update-a-webhook/index.js";

const mocks = vi.hoisted(() => ({
  getClient: vi.fn(),
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../../src/services/chatwoot-client.js", () => ({ getClient: mocks.getClient }));

type ToolResult = { content: Array<{ type: "text"; text: string }>; structuredContent?: Record<string, unknown> };
type ToolHandler = (input: Record<string, unknown>) => Promise<ToolResult>;

const json = ResponseFormat.JSON;
const listResponse = {
  data: [{ id: 6, url: "https://example.test/events", name: "Events", subscriptions: ["message_created"], secret: "synthetic-secret" }],
  error: undefined,
  response: new Response(null, { status: 200 }),
};
const objectResponse = {
  data: { id: 6, url: "https://example.test/events", name: "Events", subscriptions: ["message_created"], secret: "synthetic-secret" },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

describe("webhook tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.GET.mockResolvedValue(listResponse);
    mocks.POST.mockResolvedValue(objectResponse);
    mocks.PATCH.mockResolvedValue(objectResponse);
    mocks.DELETE.mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    mocks.getClient.mockReturnValue({
      GET: mocks.GET,
      POST: mocks.POST,
      PATCH: mocks.PATCH,
      DELETE: mocks.DELETE,
    });
  });

  it.each([
    {
      module: listModule,
      name: "listAllWebhooks",
      method: "GET",
      route: "/api/v1/accounts/{account_id}/webhooks",
      input: { account_id: 3, response_format: json },
      options: { params: { path: { account_id: 3 } } },
    },
    {
      module: createModule,
      name: "createWebhook",
      method: "POST",
      route: "/api/v1/accounts/{account_id}/webhooks",
      input: { account_id: 3, url: "https://example.test/events", name: "Events", subscriptions: ["message_created"], response_format: json },
      options: {
        params: { path: { account_id: 3 } },
        body: { url: "https://example.test/events", name: "Events", subscriptions: ["message_created"] },
      },
    },
    {
      module: updateModule,
      name: "updateWebhook",
      method: "PATCH",
      route: "/api/v1/accounts/{account_id}/webhooks/{webhook_id}",
      input: { account_id: 3, webhook_id: 6, name: "Updated Events", response_format: json },
      options: { params: { path: { account_id: 3, webhook_id: 6 } }, body: { name: "Updated Events" } },
    },
    {
      module: deleteModule,
      name: "deleteWebhook",
      method: "DELETE",
      route: "/api/v1/accounts/{account_id}/webhooks/{webhook_id}",
      input: { account_id: 3, webhook_id: 6, response_format: json },
      options: { params: { path: { account_id: 3, webhook_id: 6 } } },
    },
  ])("$name calls $method $route with documented arguments", async ({ module, name, method, route, input, options }) => {
    const handler = (module as unknown as Record<string, unknown>)[name];
    expect(typeof handler).toBe("function");
    if (typeof handler !== "function") return;

    const result = await (handler as ToolHandler)(input);
    const request = mocks[method as keyof typeof mocks];
    expect(request).toHaveBeenCalledWith(route, options);
    expect(result.content[0]?.type).toBe("text");
    expect(result.structuredContent).toBeDefined();
    expect(JSON.stringify(result)).not.toContain("synthetic-secret");
  });
});
