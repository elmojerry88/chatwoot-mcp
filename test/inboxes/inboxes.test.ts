import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

import {
  AddNewAgentToInboxSchema,
  CreateInboxSchema,
  DeleteAgentInInboxSchema,
  GetAccountBrandedEmailLayoutSchema,
  GetInboxAgentBotSchema,
  GetInboxMembersSchema,
  GetInboxSchema,
  ListInboxesSchema,
  ListWhatsappMessageTemplatesSchema,
  UpdateAccountBrandedEmailLayoutSchema,
  UpdateAgentsInInboxSchema,
  UpdateInboxAgentBotSchema,
  UpdateInboxSchema,
  addNewAgentToInbox,
  createInbox,
  deleteAgentInInbox,
  getAccountBrandedEmailLayout,
  getInbox,
  getInboxAgentBot,
  getInboxMembers,
  listInboxes,
  listWhatsappMessageTemplates,
  updateAccountBrandedEmailLayout,
  updateAgentsInInbox,
  updateInbox,
  updateInboxAgentBot,
} from "../../src/tools/inboxes/index.js";

function result(data: unknown, status = 200) {
  return {
    data,
    error: undefined,
    response: new Response(null, { status }),
  };
}

describe("inbox tool schemas", () => {
  it("validates branded email layout limits and nullable reset", () => {
    expect(
      UpdateAccountBrandedEmailLayoutSchema.parse({
        account_id: 2,
        branded_email_layout: null,
      }).branded_email_layout
    ).toBeNull();
    expect(() =>
      UpdateAccountBrandedEmailLayoutSchema.parse({
        account_id: 2,
        branded_email_layout: "x".repeat(262145),
      })
    ).toThrow();
    expect(GetAccountBrandedEmailLayoutSchema.parse({ account_id: 2 })).toMatchObject({
      response_format: "markdown",
    });
  });

  it("validates documented inbox channel requirements and path IDs", () => {
    expect(
      CreateInboxSchema.parse({ account_id: 2, channel: { type: "api" } })
    ).toMatchObject({ channel: { type: "api" } });
    expect(() =>
      CreateInboxSchema.parse({ account_id: 2, channel: { type: "telegram" } })
    ).toThrow();
    expect(GetInboxSchema.parse({ account_id: 2, id: 0 })).toMatchObject({ id: 0 });
    expect(
      UpdateInboxAgentBotSchema.parse({ account_id: 2, id: 4, agent_bot: 0 })
    ).toMatchObject({ agent_bot: 0 });
    expect(GetInboxAgentBotSchema.parse({ account_id: 2, id: 1 })).toMatchObject({
      id: 1,
    });
  });

  it("keeps inbox member body types from the OpenAPI contract", () => {
    expect(
      AddNewAgentToInboxSchema.parse({
        account_id: 2,
        inbox_id: 4,
        user_ids: [7],
      })
    ).toMatchObject({ inbox_id: 4, user_ids: [7] });
    expect(
      UpdateAgentsInInboxSchema.parse({
        account_id: 2,
        inbox_id: "4",
        user_ids: [7],
      })
    ).toMatchObject({ inbox_id: "4" });
    expect(
      DeleteAgentInInboxSchema.parse({
        account_id: 2,
        inbox_id: "4",
        user_ids: [7],
      })
    ).toMatchObject({ inbox_id: "4" });
  });
});

describe("inbox tools call their documented V1 operations", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("GETs the account branded email layout", async () => {
    const get = vi.fn().mockResolvedValue(result({ branded_email_layout: "<html/>" }));
    getClientMock.mockReturnValue({ GET: get });
    await getAccountBrandedEmailLayout({ account_id: 2, response_format: "json" });
    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/branded_email_layout",
      { params: { path: { account_id: 2 } } }
    );
  });

  it("truncates oversized branded layout text while keeping structured data intact", async () => {
    const layout = "x".repeat(26000);
    const get = vi
      .fn()
      .mockResolvedValue(result({ branded_email_layout: layout }));
    getClientMock.mockReturnValue({ GET: get });
    const response = await getAccountBrandedEmailLayout({
      account_id: 2,
      response_format: "json",
    });
    expect(response.content[0].text).toContain("Response truncated at 25000 characters.");
    expect(response.structuredContent).toMatchObject({ branded_email_layout: layout });
  });

  it("PATCHes the account branded email layout", async () => {
    const patch = vi.fn().mockResolvedValue(result({ branded_email_layout: null }));
    getClientMock.mockReturnValue({ PATCH: patch });
    await updateAccountBrandedEmailLayout({
      account_id: 2,
      branded_email_layout: null,
      response_format: "json",
    });
    expect(patch).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/branded_email_layout",
      {
        params: { path: { account_id: 2 } },
        body: { branded_email_layout: null },
      }
    );
  });

  it("truncates oversized update response text while keeping structured data intact", async () => {
    const layout = "x".repeat(26000);
    const patch = vi
      .fn()
      .mockResolvedValue(result({ branded_email_layout: layout }));
    getClientMock.mockReturnValue({ PATCH: patch });
    const response = await updateAccountBrandedEmailLayout({
      account_id: 2,
      branded_email_layout: layout,
      response_format: "json",
    });
    expect(response.content[0].text).toContain("Response truncated at 25000 characters.");
    expect(response.structuredContent).toMatchObject({ branded_email_layout: layout });
  });

  it("GETs the account inbox list", async () => {
    const get = vi.fn().mockResolvedValue(result({ payload: [{ id: 4 }] }));
    getClientMock.mockReturnValue({ GET: get });
    await listInboxes({ account_id: 2, response_format: "json" });
    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/inboxes", {
      params: { path: { account_id: 2 } },
    });
  });

  it("POSTs the inbox creation payload", async () => {
    const post = vi.fn().mockResolvedValue(result({ id: 4, name: "Support" }));
    getClientMock.mockReturnValue({ POST: post });
    await createInbox({
      account_id: 2,
      name: "Support",
      channel: { type: "api" },
      response_format: "json",
    });
    expect(post).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/inboxes", {
      params: { path: { account_id: 2 } },
      body: { name: "Support", channel: { type: "api" } },
    });
  });

  it("GETs one inbox by the documented numeric ID", async () => {
    const get = vi.fn().mockResolvedValue(result({ id: 4, name: "Support" }));
    getClientMock.mockReturnValue({ GET: get });
    await getInbox({ account_id: 2, id: 4, response_format: "json" });
    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/inboxes/{id}", {
      params: { path: { account_id: 2, id: 4 } },
    });
  });

  it("PATCHes inbox settings", async () => {
    const patch = vi.fn().mockResolvedValue(result({ id: 4, greeting_enabled: true }));
    getClientMock.mockReturnValue({ PATCH: patch });
    await updateInbox({
      account_id: 2,
      id: 4,
      greeting_enabled: true,
      response_format: "json",
    });
    expect(patch).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/inboxes/{id}", {
      params: { path: { account_id: 2, id: 4 } },
      body: { greeting_enabled: true },
    });
  });

  it("GETs WhatsApp message templates with the optional name filter", async () => {
    const get = vi.fn().mockResolvedValue(result({ templates: [] }));
    getClientMock.mockReturnValue({ GET: get });
    await listWhatsappMessageTemplates({
      account_id: 2,
      id: 4,
      name: "welcome",
      response_format: "json",
    });
    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/inboxes/{id}/message_templates",
      { params: { path: { account_id: 2, id: 4 }, query: { name: "welcome" } } }
    );
  });

  it("treats the documented 204 response as no assigned inbox agent bot", async () => {
    const get = vi.fn().mockResolvedValue(result(undefined, 204));
    getClientMock.mockReturnValue({ GET: get });
    const response = await getInboxAgentBot({
      account_id: 2,
      id: 4,
      response_format: "json",
    });
    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/inboxes/{id}/agent_bot",
      { params: { path: { account_id: 2, id: 4 } } }
    );
    expect(response.structuredContent).toMatchObject({ inbox_id: 4, agent_bot: null });
  });

  it("does not expose an agent bot access token in tool output", async () => {
    const get = vi.fn().mockResolvedValue(
      result({ id: 9, name: "Bot", access_token: "synthetic-secret" })
    );
    getClientMock.mockReturnValue({ GET: get });
    const response = await getInboxAgentBot({
      account_id: 2,
      id: 4,
      response_format: "json",
    });
    expect(JSON.stringify(response.structuredContent)).not.toContain("synthetic-secret");
    expect(response.structuredContent).toMatchObject({
      inbox_id: 4,
      agent_bot: { id: 9, name: "Bot" },
    });
  });

  it("POSTs the agent bot assignment and handles its empty 204 response", async () => {
    const post = vi.fn().mockResolvedValue(result(undefined, 204));
    getClientMock.mockReturnValue({ POST: post });
    const response = await updateInboxAgentBot({
      account_id: 2,
      id: 4,
      agent_bot: 9,
      response_format: "json",
    });
    expect(post).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/inboxes/{id}/set_agent_bot",
      { params: { path: { account_id: 2, id: 4 } }, body: { agent_bot: 9 } }
    );
    expect(response.structuredContent).toMatchObject({ inbox_id: 4, agent_bot: 9 });
  });

  it("GETs inbox members by account and inbox IDs", async () => {
    const get = vi.fn().mockResolvedValue(result({ payload: [{ id: 9 }] }));
    getClientMock.mockReturnValue({ GET: get });
    await getInboxMembers({ account_id: 2, inbox_id: 4, response_format: "json" });
    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/inbox_members/{inbox_id}",
      { params: { path: { account_id: 2, inbox_id: 4 } } }
    );
  });

  it("POSTs agent membership using the required inbox ID and user ID list", async () => {
    const post = vi.fn().mockResolvedValue(result({ payload: [{ id: 9 }] }));
    getClientMock.mockReturnValue({ POST: post });
    await addNewAgentToInbox({
      account_id: 2,
      inbox_id: 4,
      user_ids: [9],
      response_format: "json",
    });
    expect(post).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/inbox_members", {
      params: { path: { account_id: 2 } },
      body: { inbox_id: 4, user_ids: [9] },
    });
  });

  it("PATCHes agent membership with the string inbox ID defined by the contract", async () => {
    const patch = vi.fn().mockResolvedValue(result({ payload: [{ id: 9 }] }));
    getClientMock.mockReturnValue({ PATCH: patch });
    await updateAgentsInInbox({
      account_id: 2,
      inbox_id: "4",
      user_ids: [9],
      response_format: "json",
    });
    expect(patch).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/inbox_members", {
      params: { path: { account_id: 2 } },
      body: { inbox_id: "4", user_ids: [9] },
    });
  });

  it("DELETEs agent membership and treats the empty 200 as success", async () => {
    const remove = vi.fn().mockResolvedValue(result(undefined, 200));
    getClientMock.mockReturnValue({ DELETE: remove });
    const response = await deleteAgentInInbox({
      account_id: 2,
      inbox_id: "4",
      user_ids: [9],
      response_format: "json",
    });
    expect(remove).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/inbox_members", {
      params: { path: { account_id: 2 } },
      body: { inbox_id: "4", user_ids: [9] },
    });
    expect(response.structuredContent).toMatchObject({ inbox_id: "4", user_ids: [9] });
  });
});
