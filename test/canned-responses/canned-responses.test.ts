import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

const loadCannedResponses = () =>
  import("../../src/tools/canned-responses/index.js").catch(() => null);

const sampleCannedResponse = {
  id: 11,
  account_id: 3,
  short_code: "welcome",
  content: "Hello, {{contact.name}}! Welcome.",
  visibility: "shared" as const,
  created_at: "2026-01-02T00:00:00.000Z",
  updated_at: "2026-01-02T00:00:00.000Z",
  files: [],
};

describe("canned response tools", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("lists canned responses from the account route", async () => {
    const tools = await loadCannedResponses();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: [sampleCannedResponse],
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await tools.getAccountCannedResponse({
      account_id: 3,
      response_format: "json",
    });

    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/canned_responses",
      { params: { path: { account_id: 3 } } }
    );
    expect(result.structuredContent).toEqual({ canned_responses: [sampleCannedResponse] });
  });

  it("creates a canned response with visibility and signed file IDs", async () => {
    const tools = await loadCannedResponses();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const post = vi.fn().mockResolvedValue({
      data: sampleCannedResponse,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ POST: post });

    const result = await tools.addNewCannedResponseToAccount({
      account_id: 3,
      short_code: "welcome",
      content: "Hello, {{contact.name}}! Welcome.",
      visibility: "shared",
      files: ["signed-file-id"],
      response_format: "markdown",
    });

    expect(post).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/canned_responses",
      {
        params: { path: { account_id: 3 } },
        body: {
          short_code: "welcome",
          content: "Hello, {{contact.name}}! Welcome.",
          visibility: "shared",
          files: ["signed-file-id"],
        },
      }
    );
    expect(result.structuredContent).toEqual(sampleCannedResponse);
  });

  it("updates a canned response using both path IDs and the documented payload", async () => {
    const tools = await loadCannedResponses();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const patch = vi.fn().mockResolvedValue({
      data: { ...sampleCannedResponse, visibility: "personal" },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ PATCH: patch });

    const result = await tools.updateCannedResponseInAccount({
      account_id: 3,
      id: 11,
      visibility: "personal",
      files: [],
      response_format: "json",
    });

    expect(patch).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/canned_responses/{id}",
      {
        params: { path: { account_id: 3, id: 11 } },
        body: { visibility: "personal", files: [] },
      }
    );
    expect(result.structuredContent).toMatchObject({ id: 11, visibility: "personal" });
  });

  it("treats a bodyless 200 DELETE as success", async () => {
    const tools = await loadCannedResponses();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const remove = vi.fn().mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ DELETE: remove });

    const result = await tools.deleteCannedResponseFromAccount({
      account_id: 3,
      id: 11,
      response_format: "markdown",
    });

    expect(remove).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/canned_responses/{id}",
      { params: { path: { account_id: 3, id: 11 } } }
    );
    expect(result.structuredContent).toEqual({ id: 11, status: 200 });
  });
});
