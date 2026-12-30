import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

import {
  CreateCustomFilterSchema,
  DeleteCustomFilterSchema,
  GetCustomFilterDetailsSchema,
  ListAllFiltersSchema,
  UpdateCustomFilterSchema,
  createCustomFilter,
  deleteCustomFilter,
  getCustomFilterDetails,
  listAllFilters,
  updateCustomFilter,
} from "../../src/tools/custom-filters/index.js";

function result(data: unknown, status = 200) {
  return {
    data,
    error: undefined,
    response: new Response(null, { status }),
  };
}

describe("custom filter schemas", () => {
  it("validates the optional filter type against the documented enum", () => {
    expect(
      ListAllFiltersSchema.parse({
        account_id: 3,
        filter_type: "contact",
        response_format: "json",
      })
    ).toMatchObject({ filter_type: "contact" });
    expect(() =>
      ListAllFiltersSchema.parse({ account_id: 3, filter_type: "inbox" })
    ).toThrow();
  });

  it("validates filter fields and keeps query as an open object", () => {
    expect(
      CreateCustomFilterSchema.parse({
        account_id: 3,
        filter_type: "conversation",
        name: "Open priority conversations",
        type: "conversation",
        query: { status: "open", priority: ["high"] },
      })
    ).toMatchObject({
      name: "Open priority conversations",
      type: "conversation",
      query: { status: "open", priority: ["high"] },
    });
    expect(() =>
      UpdateCustomFilterSchema.parse({ account_id: 3, custom_filter_id: 7, type: "inbox" })
    ).toThrow();
  });

  it("accepts integer custom filter IDs and rejects non-integer IDs", () => {
    expect(
      GetCustomFilterDetailsSchema.parse({ account_id: 3, custom_filter_id: 0 })
    ).toMatchObject({ custom_filter_id: 0 });
    expect(() =>
      DeleteCustomFilterSchema.parse({ account_id: 3, custom_filter_id: 1.5 })
    ).toThrow();
  });
});

describe("custom filter tools call their documented V1 operations", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("GETs the account filters and passes the optional filter_type query", async () => {
    const get = vi.fn().mockResolvedValue(
      result([{ id: 8, name: "Open", type: "conversation", query: { status: "open" } }])
    );
    getClientMock.mockReturnValue({ GET: get });
    const response = await listAllFilters({
      account_id: 3,
      filter_type: "conversation",
      response_format: "json",
    });
    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_filters",
      {
        params: {
          path: { account_id: 3 },
          query: { filter_type: "conversation" },
        },
      }
    );
    expect(response.structuredContent).toEqual([
      { id: 8, name: "Open", type: "conversation", query: { status: "open" } },
    ]);
  });

  it("POSTs a custom filter with filter_type in the query and fields in JSON body", async () => {
    const post = vi.fn().mockResolvedValue(
      result({ id: 8, name: "Open", type: "conversation", query: { status: "open" } })
    );
    getClientMock.mockReturnValue({ POST: post });
    await createCustomFilter({
      account_id: 3,
      filter_type: "conversation",
      name: "Open",
      type: "conversation",
      query: { status: "open" },
      response_format: "json",
    });
    expect(post).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_filters",
      {
        params: {
          path: { account_id: 3 },
          query: { filter_type: "conversation" },
        },
        body: { name: "Open", type: "conversation", query: { status: "open" } },
      }
    );
  });

  it("GETs a custom filter by account and custom filter IDs", async () => {
    const get = vi.fn().mockResolvedValue(
      result({ id: 8, name: "Open", type: "conversation", query: {} })
    );
    getClientMock.mockReturnValue({ GET: get });
    await getCustomFilterDetails({
      account_id: 3,
      custom_filter_id: 8,
      response_format: "markdown",
    });
    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}",
      { params: { path: { account_id: 3, custom_filter_id: 8 } } }
    );
  });

  it("PATCHes a custom filter with the documented JSON payload", async () => {
    const patch = vi.fn().mockResolvedValue(
      result({ id: 8, name: "Resolved", type: "conversation", query: { status: "resolved" } })
    );
    getClientMock.mockReturnValue({ PATCH: patch });
    await updateCustomFilter({
      account_id: 3,
      custom_filter_id: 8,
      name: "Resolved",
      type: "conversation",
      query: { status: "resolved" },
      response_format: "json",
    });
    expect(patch).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}",
      {
        params: { path: { account_id: 3, custom_filter_id: 8 } },
        body: { name: "Resolved", type: "conversation", query: { status: "resolved" } },
      }
    );
  });

  it("treats the bodyless 200 DELETE as a successful deletion", async () => {
    const remove = vi.fn().mockResolvedValue(result(undefined, 200));
    getClientMock.mockReturnValue({ DELETE: remove });
    const response = await deleteCustomFilter({
      account_id: 3,
      custom_filter_id: 8,
      response_format: "json",
    });
    expect(remove).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_filters/{custom_filter_id}",
      { params: { path: { account_id: 3, custom_filter_id: 8 } } }
    );
    expect(response.structuredContent).toEqual({ custom_filter_id: 8, deleted: true });
  });

  it("returns the shared API error message on unauthorized list requests", async () => {
    const get = vi.fn().mockResolvedValue({
      data: undefined,
      error: { description: "Unauthorized" },
      response: new Response(null, { status: 401 }),
    });
    getClientMock.mockReturnValue({ GET: get });
    const response = await listAllFilters({ account_id: 3, response_format: "markdown" });
    expect(response.content[0].text).toContain("Authentication failed");
  });
});
