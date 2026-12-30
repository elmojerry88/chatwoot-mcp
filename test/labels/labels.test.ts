import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

const loadLabels = () => import("../../src/tools/labels/index.js").catch(() => null);

describe("label tools", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("lists labels from the account labels route", async () => {
    const labels = await loadLabels();
    expect(labels).not.toBeNull();
    if (!labels) return;

    const get = vi.fn().mockResolvedValue({
      data: {
        payload: [
          {
            id: 7,
            title: "support",
            description: "Needs follow-up",
            color: "#1f93ff",
            show_on_sidebar: true,
          },
        ],
      },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await labels.listLabels({ account_id: 3, response_format: "json" });

    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/labels", {
      params: { path: { account_id: 3 } },
    });
    expect(result.structuredContent).toEqual({
      labels: [
        {
          id: 7,
          title: "support",
          description: "Needs follow-up",
          color: "#1f93ff",
          show_on_sidebar: true,
        },
      ],
    });
  });

  it("creates a label with the documented JSON fields", async () => {
    const labels = await loadLabels();
    expect(labels).not.toBeNull();
    if (!labels) return;

    const post = vi.fn().mockResolvedValue({
      data: { id: 9, title: "billing", description: "Billing questions", color: "#123abc", show_on_sidebar: false },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ POST: post });

    const result = await labels.createLabel({
      account_id: 3,
      title: "billing",
      description: "Billing questions",
      color: "#123abc",
      show_on_sidebar: false,
      response_format: "json",
    });

    expect(post).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/labels", {
      params: { path: { account_id: 3 } },
      body: {
        title: "billing",
        description: "Billing questions",
        color: "#123abc",
        show_on_sidebar: false,
      },
    });
    expect(result.structuredContent).toMatchObject({ id: 9, title: "billing" });
  });

  it("gets a label using the account and label path parameters", async () => {
    const labels = await loadLabels();
    expect(labels).not.toBeNull();
    if (!labels) return;

    const get = vi.fn().mockResolvedValue({
      data: { id: 7, title: "support", color: "#1f93ff", show_on_sidebar: true },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await labels.getLabel({ account_id: 3, id: 7, response_format: "markdown" });

    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/labels/{id}", {
      params: { path: { account_id: 3, id: 7 } },
    });
    expect(result.structuredContent).toEqual({ id: 7, title: "support", color: "#1f93ff", show_on_sidebar: true });
  });

  it("updates a label through PATCH with the documented body", async () => {
    const labels = await loadLabels();
    expect(labels).not.toBeNull();
    if (!labels) return;

    const patch = vi.fn().mockResolvedValue({
      data: { id: 7, title: "priority", color: "#ff0000", show_on_sidebar: true },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ PATCH: patch });

    const result = await labels.updateLabel({
      account_id: 3,
      id: 7,
      title: "priority",
      color: "#ff0000",
      show_on_sidebar: true,
      response_format: "json",
    });

    expect(patch).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/labels/{id}", {
      params: { path: { account_id: 3, id: 7 } },
      body: { title: "priority", color: "#ff0000", show_on_sidebar: true },
    });
    expect(result.structuredContent).toMatchObject({ id: 7, title: "priority" });
  });

  it("treats the documented bodyless 200 label delete as success", async () => {
    const labels = await loadLabels();
    expect(labels).not.toBeNull();
    if (!labels) return;

    const remove = vi.fn().mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ DELETE: remove });

    const result = await labels.deleteLabel({ account_id: 3, id: 7, response_format: "markdown" });

    expect(remove).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/labels/{id}", {
      params: { path: { account_id: 3, id: 7 } },
    });
    expect(result.structuredContent).toEqual({ id: 7, status: 200 });
  });
});
