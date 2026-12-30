import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getPlatformApiClient: () => http,
}));

import * as createModule from "../../src/tools/platform-accounts/create-an-account/index.js";
import * as getModule from "../../src/tools/platform-accounts/get-details-of-an-account/index.js";
import * as updateModule from "../../src/tools/platform-accounts/update-an-account/index.js";
import * as deleteModule from "../../src/tools/platform-accounts/delete-an-account/index.js";

type ToolResult = {
  content: Array<{ text?: string }>;
  structuredContent?: unknown;
};
type ToolFunction = (input: Record<string, unknown>) => Promise<ToolResult>;
type InputSchema = { safeParse(value: unknown): { success: boolean } };

const CreatePlatformAccountSchema = createModule.CreatePlatformAccountSchema as InputSchema;
const createPlatformAccount = createModule.createPlatformAccount as ToolFunction;
const GetPlatformAccountSchema = getModule.GetPlatformAccountSchema as InputSchema;
const getPlatformAccount = getModule.getPlatformAccount as ToolFunction;
const UpdatePlatformAccountSchema = updateModule.UpdatePlatformAccountSchema as InputSchema;
const updatePlatformAccount = updateModule.updatePlatformAccount as ToolFunction;
const DeletePlatformAccountSchema = deleteModule.DeletePlatformAccountSchema as InputSchema;
const deletePlatformAccount = deleteModule.deletePlatformAccount as ToolFunction;

const ok = (data: unknown = { id: 17, name: "Support" }) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(ok({ id: 17, name: "Support" }));
  http.POST.mockResolvedValue(ok({ id: 17, name: "Support" }));
  http.PATCH.mockResolvedValue(ok({ id: 17, name: "Customer support" }));
  http.DELETE.mockResolvedValue(ok(undefined));
});

describe("platform account tools", () => {
  it("validates documented status values and account IDs", () => {
    expect(typeof CreatePlatformAccountSchema?.safeParse).toBe("function");
    expect(typeof GetPlatformAccountSchema?.safeParse).toBe("function");
    expect(typeof UpdatePlatformAccountSchema?.safeParse).toBe("function");
    expect(typeof DeletePlatformAccountSchema?.safeParse).toBe("function");

    expect(
      CreatePlatformAccountSchema.safeParse({ name: "Support", status: "active" }).success
    ).toBe(true);
    expect(
      CreatePlatformAccountSchema.safeParse({ name: "Support", status: "pending" }).success
    ).toBe(false);
    expect(GetPlatformAccountSchema.safeParse({ account_id: 17 }).success).toBe(true);
    expect(GetPlatformAccountSchema.safeParse({ account_id: 0 }).success).toBe(false);
  });

  it("creates an account using the Platform API payload", async () => {
    expect(typeof createPlatformAccount).toBe("function");
    await createPlatformAccount({
      name: "Support",
      locale: "en",
      domain: "support.example.test",
      support_email: "help@example.test",
      status: "active",
      limits: { agents: 12 },
      custom_attributes: { plan: "gold" },
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith("/platform/api/v1/accounts", {
      body: {
        name: "Support",
        locale: "en",
        domain: "support.example.test",
        support_email: "help@example.test",
        status: "active",
        limits: { agents: 12 },
        custom_attributes: { plan: "gold" },
      },
    });
  });

  it("gets account details using the Platform API path", async () => {
    expect(typeof getPlatformAccount).toBe("function");
    const result = await getPlatformAccount({
      account_id: 17,
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith("/platform/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 17 } },
    });
    expect(result.structuredContent).toEqual({ id: 17, name: "Support" });
  });

  it("updates account details with the documented request body", async () => {
    expect(typeof updatePlatformAccount).toBe("function");
    await updatePlatformAccount({
      account_id: 17,
      name: "Customer support",
      status: "suspended",
      response_format: ResponseFormat.JSON,
    });

    expect(http.PATCH).toHaveBeenCalledWith("/platform/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 17 } },
      body: { name: "Customer support", status: "suspended" },
    });
  });

  it("deletes an account without a request body", async () => {
    expect(typeof deletePlatformAccount).toBe("function");
    const result = await deletePlatformAccount({
      account_id: 17,
      response_format: ResponseFormat.JSON,
    });

    expect(http.DELETE).toHaveBeenCalledWith("/platform/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 17 } },
    });
    expect(result.structuredContent).toEqual({ success: true });
  });

  it("returns an authentication error without a false success result", async () => {
    expect(typeof createPlatformAccount).toBe("function");
    http.POST.mockResolvedValueOnce({
      data: undefined,
      error: { message: "unauthorized" },
      response: new Response(null, { status: 401 }),
    });

    const result = await createPlatformAccount({
      name: "Support",
      response_format: ResponseFormat.JSON,
    });
    expect(result.content[0]?.text).toContain("Authentication failed");
    expect(result.structuredContent).toBeUndefined();
  });

  it("redacts credential fields from nested account response data", async () => {
    expect(typeof getPlatformAccount).toBe("function");
    http.GET.mockResolvedValueOnce(
      ok({
        id: 17,
        user: {
          name: "Platform owner",
          access_token: "synthetic-access-token",
          pubsub_token: "synthetic-pubsub-token",
          auth: { refresh_token: "synthetic-refresh-token" },
        },
      })
    );

    const result = await getPlatformAccount({
      account_id: 17,
      response_format: ResponseFormat.JSON,
    });
    expect(result.structuredContent).toEqual({
      id: 17,
      user: {
        name: "Platform owner",
        access_token: "[REDACTED]",
        pubsub_token: "[REDACTED]",
        auth: { refresh_token: "[REDACTED]" },
      },
    });
    expect(result.content[0]?.text).not.toContain("synthetic-access-token");
    expect(result.content[0]?.text).not.toContain("synthetic-pubsub-token");
  });
});
