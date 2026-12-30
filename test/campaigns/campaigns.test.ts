import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

const loadCampaignTools = () => import("../../src/tools/campaigns/index.js").catch(() => null);

const campaignFixture = {
  id: 12,
  title: "Welcome campaign",
  account_id: 3,
  message: "Hello",
  campaign_status: "active",
  campaign_type: "one_off",
  enabled: true,
  scheduled_at: 1800000000,
  started_at: null,
  completed_at: null,
  audience: [{ type: "Label", id: 9 }],
  trigger_rules: {},
  trigger_only_during_business_hours: false,
  created_at: "2026-01-02T00:00:00.000Z",
  updated_at: "2026-01-02T00:00:00.000Z",
};

describe("campaign tools", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("lists campaigns with the documented account path", async () => {
    const tools = await loadCampaignTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: [campaignFixture],
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await tools.listCampaigns({ account_id: 3, response_format: "json" });

    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/campaigns", {
      params: { path: { account_id: 3 } },
    });
    expect(result.structuredContent).toEqual({ campaigns: [campaignFixture] });
  });

  it("creates a campaign using the documented request envelope", async () => {
    const tools = await loadCampaignTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const post = vi.fn().mockResolvedValue({
      data: campaignFixture,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ POST: post });

    const campaign = {
      title: "Welcome campaign",
      inbox_id: 5,
      message: "Hello {{ contact.name }}",
      scheduled_at: "2027-01-15T10:00:00Z",
      audience: [{ type: "Label" as const, id: 9 }],
    };
    const result = await tools.createCampaign({
      account_id: 3,
      campaign,
      response_format: "json",
    });

    expect(post).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/campaigns", {
      params: { path: { account_id: 3 } },
      body: { campaign },
    });
    expect(result.structuredContent).toEqual(campaignFixture);
  });

  it("gets a campaign using its account-scoped ID", async () => {
    const tools = await loadCampaignTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: campaignFixture,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await tools.getCampaign({ account_id: 3, id: 12, response_format: "markdown" });

    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/campaigns/{id}", {
      params: { path: { account_id: 3, id: 12 } },
    });
    expect(result.structuredContent).toEqual(campaignFixture);
  });

  it("updates a campaign using PATCH and the nested campaign body", async () => {
    const tools = await loadCampaignTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const patch = vi.fn().mockResolvedValue({
      data: { ...campaignFixture, enabled: false },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ PATCH: patch });

    const result = await tools.updateCampaign({
      account_id: 3,
      id: 12,
      campaign: { enabled: false, description: "Pause this campaign" },
      response_format: "json",
    });

    expect(patch).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/campaigns/{id}", {
      params: { path: { account_id: 3, id: 12 } },
      body: { campaign: { enabled: false, description: "Pause this campaign" } },
    });
    expect(result.structuredContent).toMatchObject({ id: 12, enabled: false });
  });

  it("treats the documented bodyless 200 campaign delete as success", async () => {
    const tools = await loadCampaignTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const remove = vi.fn().mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ DELETE: remove });

    const result = await tools.deleteCampaign({ account_id: 3, id: 12, response_format: "markdown" });

    expect(remove).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/campaigns/{id}", {
      params: { path: { account_id: 3, id: 12 } },
    });
    expect(result.structuredContent).toEqual({ id: 12, status: 200 });
  });

  it("validates the required campaign fields and one documented create variant", async () => {
    const tools = await loadCampaignTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    expect(
      tools.CreateCampaignSchema.parse({
        account_id: 3,
        campaign: {
          title: "Website campaign",
          inbox_id: 5,
          message: "Welcome",
          trigger_rules: { url: "https://example.test/pricing" },
        },
      })
    ).toMatchObject({ campaign: { trigger_rules: { url: "https://example.test/pricing" } } });
    expect(() =>
      tools.CreateCampaignSchema.parse({
        account_id: 3,
        campaign: { title: "Missing fields" },
      })
    ).toThrow();
  });
});
