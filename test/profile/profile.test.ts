import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

const loadProfileTools = () => import("../../src/tools/profile/index.js").catch(() => null);

const profileFixture = {
  id: 8,
  account_id: 3,
  name: "Sample Agent",
  email: "sample@example.test",
  display_name: "Sample",
  avatar_url: "https://cdn.example.test/avatar.png",
  access_token: "synthetic-access-token",
  pubsub_token: "synthetic-pubsub-token",
  hmac_identifier: "synthetic-hmac",
};

describe("profile tools", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("fetches the current profile and keeps avatar_url without exposing token fields", async () => {
    const tools = await loadProfileTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: profileFixture,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await tools.fetchProfile({ response_format: "json" });

    expect(get).toHaveBeenCalledWith("/api/v1/profile");
    expect(result.structuredContent).toMatchObject({
      id: 8,
      name: "Sample Agent",
      avatar_url: "https://cdn.example.test/avatar.png",
    });
    expect(result.structuredContent).not.toHaveProperty("access_token");
    expect(result.structuredContent).not.toHaveProperty("pubsub_token");
    expect(result.structuredContent).not.toHaveProperty("hmac_identifier");
  });

  it("updates the profile through the documented JSON body", async () => {
    const tools = await loadProfileTools();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const put = vi.fn().mockResolvedValue({
      data: { ...profileFixture, display_name: "Sample Support" },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ PUT: put });

    const result = await tools.updateProfile({
      profile: {
        display_name: "Sample Support",
        message_signature: "Thanks, Sample",
        ui_settings: {},
      },
      response_format: "json",
    });

    expect(put).toHaveBeenCalledWith("/api/v1/profile", {
      body: {
        profile: {
          display_name: "Sample Support",
          message_signature: "Thanks, Sample",
          ui_settings: {},
        },
      },
    });
    expect(result.structuredContent).toMatchObject({
      display_name: "Sample Support",
      avatar_url: "https://cdn.example.test/avatar.png",
    });
    expect(result.structuredContent).not.toHaveProperty("access_token");
  });

  it("sends a profile avatar through nested multipart fields from inline bytes", async () => {
    const tools = await loadProfileTools();
    expect(tools).not.toBeNull();
    if (!tools) return;
    const put = vi.fn().mockResolvedValue({
      data: { ...profileFixture, name: "Updated" },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ PUT: put });
    const params = tools.UpdateProfileSchema.parse({
      profile: {
        name: "Updated",
        avatar: { filename: "profile.png", content_type: "image/png", data_base64: "aGVsbG8=" },
      },
      response_format: "json",
    });

    await tools.updateProfile(params);

    const request = put.mock.calls[0]?.[1] as { body: FormData };
    expect(request.body).toBeInstanceOf(FormData);
    expect(request.body.get("profile[name]")).toBe("Updated");
    expect(await (request.body.get("profile[avatar]") as Blob).text()).toBe("hello");
  });
});
