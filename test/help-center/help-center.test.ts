import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

import {
  AddNewArticleToAccountSchema,
  AddNewCategoryToAccountSchema,
  AddNewPortalToAccountSchema,
  GetPortalDetailsSchema,
  GetPortalSchema,
  UpdatePortalToAccountSchema,
  addNewArticleToAccount,
  addNewCategoryToAccount,
  addNewPortalToAccount,
  getPortal,
  getPortalDetails,
  updatePortalToAccount,
} from "../../src/tools/help-center/index.js";

function result(data: unknown, status = 200) {
  return {
    data,
    error: undefined,
    response: new Response(null, { status }),
  };
}

describe("help center schemas", () => {
  it("validates portal payload fields and keeps config as an open object", () => {
    expect(
      AddNewPortalToAccountSchema.parse({
        account_id: 5,
        name: "Handbook",
        slug: "handbook",
        archived: false,
        config: { allowed_locales: ["en", "pt"], default_locale: "en" },
      })
    ).toMatchObject({ name: "Handbook", slug: "handbook", config: { default_locale: "en" } });
  });

  it("requires portal_slug to be a string path value", () => {
    expect(
      GetPortalDetailsSchema.parse({
        account_id: 5,
        portal_slug: "handbook",
        response_format: "json",
      })
    ).toMatchObject({ portal_slug: "handbook" });
    expect(() => GetPortalDetailsSchema.parse({ account_id: 5, portal_slug: 11 })).toThrow();
    expect(GetPortalSchema.parse({ account_id: 5 })).toMatchObject({
      response_format: "markdown",
    });
  });

  it("validates category and article payload types without adding required fields", () => {
    expect(
      AddNewCategoryToAccountSchema.parse({
        account_id: 5,
        portal_slug: "handbook",
        name: "Guides",
        position: 2,
        icon: "📚",
      })
    ).toMatchObject({ name: "Guides", position: 2 });
    expect(
      AddNewArticleToAccountSchema.parse({
        account_id: 5,
        portal_slug: "handbook",
        title: "Setup",
        status: 1,
        meta: { tags: ["setup"] },
      })
    ).toMatchObject({ title: "Setup", status: 1, meta: { tags: ["setup"] } });
    expect(() =>
      AddNewArticleToAccountSchema.parse({
        account_id: 5,
        portal_slug: "handbook",
        status: "published",
      })
    ).toThrow();
    expect(
      UpdatePortalToAccountSchema.parse({
        account_id: 5,
        portal_slug: "handbook",
        slug: "new-handbook",
      })
    ).toMatchObject({ slug: "new-handbook" });
  });
});

describe("help center tools call their documented V1 operations", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("POSTs a portal with the account path and documented JSON body", async () => {
    const post = vi.fn().mockResolvedValue(result({ payload: [{ id: 7, slug: "handbook" }] }));
    getClientMock.mockReturnValue({ POST: post });
    await addNewPortalToAccount({
      account_id: 5,
      name: "Handbook",
      slug: "handbook",
      response_format: "json",
    });
    expect(post).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/portals", {
      params: { path: { account_id: 5 } },
      body: { name: "Handbook", slug: "handbook" },
    });
  });

  it("GETs the list of portals with account_id only", async () => {
    const get = vi.fn().mockResolvedValue(result({ payload: [{ id: 7, slug: "handbook" }] }));
    getClientMock.mockReturnValue({ GET: get });
    await getPortal({ account_id: 5, response_format: "json" });
    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/portals", {
      params: { path: { account_id: 5 } },
    });
  });

  it("GETs portal details using portal_slug rather than a numeric ID", async () => {
    const get = vi.fn().mockResolvedValue(result({ id: 7, slug: "handbook", name: "Handbook" }));
    getClientMock.mockReturnValue({ GET: get });
    await getPortalDetails({
      account_id: 5,
      portal_slug: "handbook",
      response_format: "json",
    });
    expect(get).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}",
      { params: { path: { account_id: 5, portal_slug: "handbook" } } }
    );
  });

  it("PATCHes portal settings at the portal_slug route", async () => {
    const patch = vi.fn().mockResolvedValue(result({ payload: { id: 7, slug: "new-handbook" } }));
    getClientMock.mockReturnValue({ PATCH: patch });
    await updatePortalToAccount({
      account_id: 5,
      portal_slug: "handbook",
      slug: "new-handbook",
      response_format: "json",
    });
    expect(patch).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}",
      {
        params: { path: { account_id: 5, portal_slug: "handbook" } },
        body: { slug: "new-handbook" },
      }
    );
  });

  it("POSTs a category at the portal_slug route", async () => {
    const post = vi.fn().mockResolvedValue(result({ id: 12, name: "Guides" }));
    getClientMock.mockReturnValue({ POST: post });
    await addNewCategoryToAccount({
      account_id: 5,
      portal_slug: "handbook",
      name: "Guides",
      position: 2,
      response_format: "json",
    });
    expect(post).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}/categories",
      {
        params: { path: { account_id: 5, portal_slug: "handbook" } },
        body: { name: "Guides", position: 2 },
      }
    );
  });

  it("POSTs an article at the portal_slug route", async () => {
    const post = vi.fn().mockResolvedValue(result({ id: 21, title: "Setup", status: 1 }));
    getClientMock.mockReturnValue({ POST: post });
    await addNewArticleToAccount({
      account_id: 5,
      portal_slug: "handbook",
      title: "Setup",
      status: 1,
      response_format: "json",
    });
    expect(post).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/portals/{portal_slug}/articles",
      {
        params: { path: { account_id: 5, portal_slug: "handbook" } },
        body: { title: "Setup", status: 1 },
      }
    );
  });
});
