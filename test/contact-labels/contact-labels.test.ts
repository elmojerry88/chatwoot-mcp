import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

import {
  AddContactLabelsSchema,
  ListContactLabelsSchema,
  addContactLabels,
  listContactLabels,
} from "../../src/tools/contact-labels/index.js";

describe("contact label tools", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("validates documented path parameters and required labels", () => {
    expect(
      ListContactLabelsSchema.parse({ account_id: 3, id: 12.5 })
    ).toMatchObject({ account_id: 3, id: 12.5, response_format: "markdown" });

    expect(
      AddContactLabelsSchema.parse({
        account_id: 3,
        id: 12,
        labels: ["support", "billing"],
      })
    ).toMatchObject({ labels: ["support", "billing"] });

    expect(() =>
      AddContactLabelsSchema.parse({ account_id: 3, id: 12 })
    ).toThrow();
    expect(() =>
      AddContactLabelsSchema.parse({
        account_id: 3,
        id: 12,
        labels: ["support", 1],
      })
    ).toThrow();
  });

  it("GETs contact labels with only the documented path parameters", async () => {
    const get = vi.fn().mockResolvedValue({
      data: { payload: ["support", "billing"] },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await listContactLabels({
      account_id: 3,
      id: 12,
      response_format: "json",
    });

    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/contacts/{id}/labels",
      { params: { path: { account_id: 3, id: 12 } } }
    );
    expect(result.structuredContent).toEqual({
      contact_id: 12,
      labels: ["support", "billing"],
    });
    expect(result.content[0].text).toContain('"support"');
  });

  it("POSTs the complete replacement label list to the documented route", async () => {
    const post = vi.fn().mockResolvedValue({
      data: { payload: ["sales"] },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ POST: post });

    const result = await addContactLabels({
      account_id: 3,
      id: 12,
      labels: ["sales"],
      response_format: "markdown",
    });

    expect(post).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/contacts/{id}/labels",
      {
        params: { path: { account_id: 3, id: 12 } },
        body: { labels: ["sales"] },
      }
    );
    expect(result.structuredContent).toEqual({ contact_id: 12, labels: ["sales"] });
    expect(result.content[0].text).toContain("sales");
  });

  it("returns the shared API error message for an unauthorized response", async () => {
    const get = vi.fn().mockResolvedValue({
      data: undefined,
      error: { description: "Unauthorized" },
      response: new Response(null, { status: 401 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const result = await listContactLabels({
      account_id: 3,
      id: 12,
      response_format: "markdown",
    });

    expect(result.content[0].text).toContain("Authentication failed");
  });
});
