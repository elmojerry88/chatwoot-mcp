import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../../src/constants.js";
import * as createModule from "../../../src/tools/account-agentbots/create-an-account-agent-bot/index.js";
import * as deleteModule from "../../../src/tools/account-agentbots/delete-an-account-agent-bot/index.js";
import * as getModule from "../../../src/tools/account-agentbots/get-details-of-a-single-account-agent-bot/index.js";
import * as listModule from "../../../src/tools/account-agentbots/list-all-account-agent-bots/index.js";
import * as updateModule from "../../../src/tools/account-agentbots/update-an-account-agent-bot/index.js";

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
  data: [{ id: 5, name: "Support bot", bot_type: "webhook", access_token: "synthetic-token" }],
  error: undefined,
  response: new Response(null, { status: 200 }),
};
const objectResponse = {
  data: { id: 5, name: "Support bot", bot_type: "webhook", access_token: "synthetic-token" },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

describe("account agent bot tools", () => {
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
      name: "listAllAccountAgentBots",
      method: "GET",
      route: "/api/v1/accounts/{account_id}/agent_bots",
      input: { account_id: 3, response_format: json },
      options: { params: { path: { account_id: 3 } } },
    },
    {
      module: createModule,
      name: "createAnAccountAgentBot",
      method: "POST",
      route: "/api/v1/accounts/{account_id}/agent_bots",
      input: { account_id: 3, name: "Support bot", outgoing_url: "https://example.test/bot", bot_type: 0, bot_config: { channel: "web" }, response_format: json },
      options: {
        params: { path: { account_id: 3 } },
        body: { name: "Support bot", outgoing_url: "https://example.test/bot", bot_type: 0, bot_config: { channel: "web" } },
      },
    },
    {
      module: getModule,
      name: "getDetailsOfASingleAccountAgentBot",
      method: "GET",
      route: "/api/v1/accounts/{account_id}/agent_bots/{id}",
      input: { account_id: 3, id: 5, response_format: json },
      options: { params: { path: { account_id: 3, id: 5 } } },
    },
    {
      module: updateModule,
      name: "updateAnAccountAgentBot",
      method: "PATCH",
      route: "/api/v1/accounts/{account_id}/agent_bots/{id}",
      input: { account_id: 3, id: 5, description: "Updated", response_format: json },
      options: { params: { path: { account_id: 3, id: 5 } }, body: { description: "Updated" } },
    },
    {
      module: deleteModule,
      name: "deleteAnAccountAgentBot",
      method: "DELETE",
      route: "/api/v1/accounts/{account_id}/agent_bots/{id}",
      input: { account_id: 3, id: 5, response_format: json },
      options: { params: { path: { account_id: 3, id: 5 } } },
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
    expect(JSON.stringify(result)).not.toContain("synthetic-token");
  });

  it("uploads account agent-bot avatars from inline bytes for create and update", async () => {
    const avatar = { filename: "bot.png", content_type: "image/png", data_base64: "aGVsbG8=" };
    const createInput = createModule.CreateAnAccountAgentBotSchema.parse({ account_id: 3, name: "Support bot", avatar, response_format: json });
    await createModule.createAnAccountAgentBot(createInput);
    const createRequest = mocks.POST.mock.calls[0]?.[1] as { body: FormData };
    expect(createRequest.body).toBeInstanceOf(FormData);
    expect(createRequest.body.get("name")).toBe("Support bot");
    expect(await (createRequest.body.get("avatar") as Blob).text()).toBe("hello");

    const updateInput = updateModule.UpdateAnAccountAgentBotSchema.parse({ account_id: 3, id: 5, avatar, response_format: json });
    await updateModule.updateAnAccountAgentBot(updateInput);
    const updateRequest = mocks.PATCH.mock.calls[0]?.[1] as { body: FormData };
    expect(updateRequest.body).toBeInstanceOf(FormData);
    expect(await (updateRequest.body.get("avatar") as Blob).text()).toBe("hello");
  });
});
