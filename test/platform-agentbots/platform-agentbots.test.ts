import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPlatformApiClientMock } = vi.hoisted(() => ({
  getPlatformApiClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getPlatformApiClient: getPlatformApiClientMock,
}));

const loadPlatformAgentBots = () =>
  import("../../src/tools/platform-agentbots/index.js").catch(() => null);

const accessToken = "synthetic-agent-bot-token-should-not-leak";
const agentBotFixture = {
  id: 47,
  name: "Synthetic help bot",
  description: "Used only by a unit test",
  outgoing_url: "https://example.test/agent-bot",
  account_id: 9,
  access_token: accessToken,
};

describe("Platform API agent bot tools", () => {
  beforeEach(() => {
    getPlatformApiClientMock.mockReset();
  });

  it("lists agent bots and redacts access_token from text and structured output", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: [agentBotFixture],
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getPlatformApiClientMock.mockReturnValue({ GET: get });

    const result = await tools.listAllAgentBots({ response_format: "json" });

    expect(get).toHaveBeenCalledWith("/platform/api/v1/agent_bots");
    expect(result.structuredContent).toEqual({
      agent_bots: [
        {
          id: 47,
          name: "Synthetic help bot",
          description: "Used only by a unit test",
          outgoing_url: "https://example.test/agent-bot",
          account_id: 9,
        },
      ],
    });
    expect(JSON.stringify(result)).not.toContain(accessToken);
  });

  it("creates an agent bot with the documented JSON payload and redacts its access_token", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const post = vi.fn().mockResolvedValue({
      data: agentBotFixture,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getPlatformApiClientMock.mockReturnValue({ POST: post });

    const result = await tools.createAnAgentBot({
      name: "Synthetic help bot",
      outgoing_url: "https://example.test/agent-bot",
      account_id: 9,
      avatar_url: "https://example.test/avatar.png",
      response_format: "json",
    });

    expect(post).toHaveBeenCalledWith("/platform/api/v1/agent_bots", {
      body: {
        name: "Synthetic help bot",
        outgoing_url: "https://example.test/agent-bot",
        account_id: 9,
        avatar_url: "https://example.test/avatar.png",
      },
    });
    expect(result.structuredContent).toMatchObject({ id: 47, name: "Synthetic help bot" });
    expect(JSON.stringify(result)).not.toContain(accessToken);
  });

  it("gets one agent bot by V1 path ID and redacts its access_token", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: agentBotFixture,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getPlatformApiClientMock.mockReturnValue({ GET: get });

    const result = await tools.getDetailsOfASingleAgentBot({ id: 47, response_format: "json" });

    expect(get).toHaveBeenCalledWith("/platform/api/v1/agent_bots/{id}", {
      params: { path: { id: 47 } },
    });
    expect(result.structuredContent).toMatchObject({ id: 47, name: "Synthetic help bot" });
    expect(JSON.stringify(result)).not.toContain(accessToken);
  });

  it("updates an agent bot with the documented JSON payload and redacts its access_token", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const patch = vi.fn().mockResolvedValue({
      data: agentBotFixture,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getPlatformApiClientMock.mockReturnValue({ PATCH: patch });

    const result = await tools.updateAnAgentBot({
      id: 47,
      description: "Updated synthetic description",
      avatar_url: "https://example.test/new-avatar.png",
      response_format: "json",
    });

    expect(patch).toHaveBeenCalledWith("/platform/api/v1/agent_bots/{id}", {
      params: { path: { id: 47 } },
      body: {
        description: "Updated synthetic description",
        avatar_url: "https://example.test/new-avatar.png",
      },
    });
    expect(result.structuredContent).toMatchObject({ id: 47, name: "Synthetic help bot" });
    expect(JSON.stringify(result)).not.toContain(accessToken);
  });

  it("deletes an agent bot without assuming a response body", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const remove = vi.fn().mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getPlatformApiClientMock.mockReturnValue({ DELETE: remove });

    const result = await tools.deleteAnAgentBot({ id: 47, response_format: "json" });

    expect(remove).toHaveBeenCalledWith("/platform/api/v1/agent_bots/{id}", {
      params: { path: { id: 47 } },
    });
    expect(result.content[0]?.text).toContain("47");
    expect(result.structuredContent).toBeUndefined();
    expect(JSON.stringify(result)).not.toContain(accessToken);
  });

  it("reports platform-token authentication failures without suggesting the account API token", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: undefined,
      error: { description: "Unauthorized" },
      response: new Response(null, { status: 401 }),
    });
    getPlatformApiClientMock.mockReturnValue({ GET: get });

    const result = await tools.getDetailsOfASingleAgentBot({ id: 47, response_format: "json" });

    expect(result.content[0]?.text).toContain("CHATWOOT_PLATFORM_APP_TOKEN");
    expect(result.content[0]?.text).not.toContain("API access token");
  });

  it("validates the documented create and update payload fields without exposing credentials as input", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;

    expect(
      tools.CreateAnAgentBotSchema.parse({
        name: "Synthetic help bot",
        avatar_url: "https://example.test/avatar.png",
      })
    ).toMatchObject({ name: "Synthetic help bot", avatar_url: "https://example.test/avatar.png" });
    expect(() => tools.UpdateAnAgentBotSchema.parse({ id: 47, access_token: accessToken })).toThrow();
  });

  it("uploads Platform agent-bot avatars from inline bytes for create and update", async () => {
    const tools = await loadPlatformAgentBots();
    expect(tools).not.toBeNull();
    if (!tools) return;
    const avatar = { filename: "platform-bot.png", content_type: "image/png", data_base64: "aGVsbG8=" };

    const post = vi.fn().mockResolvedValue({ data: agentBotFixture, error: undefined, response: new Response(null, { status: 200 }) });
    getPlatformApiClientMock.mockReturnValue({ POST: post });
    await tools.createAnAgentBot(tools.CreateAnAgentBotSchema.parse({ name: "Bot", avatar, response_format: "json" }));
    const createRequest = post.mock.calls[0]?.[1] as { body: FormData };
    expect(createRequest.body).toBeInstanceOf(FormData);
    expect(await (createRequest.body.get("avatar") as Blob).text()).toBe("hello");

    const patch = vi.fn().mockResolvedValue({ data: agentBotFixture, error: undefined, response: new Response(null, { status: 200 }) });
    getPlatformApiClientMock.mockReturnValue({ PATCH: patch });
    await tools.updateAnAgentBot(tools.UpdateAnAgentBotSchema.parse({ id: 47, avatar, response_format: "json" }));
    const updateRequest = patch.mock.calls[0]?.[1] as { body: FormData };
    expect(updateRequest.body).toBeInstanceOf(FormData);
    expect(await (updateRequest.body.get("avatar") as Blob).text()).toBe("hello");
  });
});
