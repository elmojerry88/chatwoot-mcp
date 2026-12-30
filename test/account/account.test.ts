import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({ GET: vi.fn(), PATCH: vi.fn() }));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: () => http,
}));

import * as detailsModule from "../../src/tools/account/get-account-details/index.js";
import * as updateModule from "../../src/tools/account/update-account/index.js";

type ToolResult = {
  content: Array<{ text?: string }>;
  structuredContent?: unknown;
};
type ToolFunction = (input: Record<string, unknown>) => Promise<ToolResult>;
type InputSchema = { safeParse(value: unknown): { success: boolean } };

const GetAccountDetailsSchema = detailsModule.GetAccountDetailsSchema as InputSchema;
const getAccountDetails = detailsModule.getAccountDetails as ToolFunction;
const UpdateAccountSchema = updateModule.UpdateAccountSchema as InputSchema;
const updateAccount = updateModule.updateAccount as ToolFunction;

const ok = (data: unknown = { id: 11, name: "Support" }) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(ok({ id: 11, name: "Support", locale: "en" }));
  http.PATCH.mockResolvedValue(ok({ id: 11, name: "Support", domain: "support.example.test" }));
});

describe("account tools", () => {
  it("validates account IDs and documented update limits", () => {
    expect(typeof GetAccountDetailsSchema?.safeParse).toBe("function");
    expect(typeof UpdateAccountSchema?.safeParse).toBe("function");

    expect(GetAccountDetailsSchema.safeParse({ account_id: 11 }).success).toBe(true);
    expect(GetAccountDetailsSchema.safeParse({ account_id: 0 }).success).toBe(false);
    expect(
      UpdateAccountSchema.safeParse({ account_id: 11, auto_resolve_after: 10 }).success
    ).toBe(true);
    expect(
      UpdateAccountSchema.safeParse({ account_id: 11, auto_resolve_after: null }).success
    ).toBe(true);
    expect(
      UpdateAccountSchema.safeParse({ account_id: 11, auto_resolve_after: 9 }).success
    ).toBe(false);
  });

  it("gets account details from the V1 account route", async () => {
    expect(typeof getAccountDetails).toBe("function");
    const result = await getAccountDetails({
      account_id: 11,
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith("/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 11 } },
    });
    expect(result.structuredContent).toEqual({ id: 11, name: "Support", locale: "en" });
  });

  it("updates account details using the documented JSON fields", async () => {
    expect(typeof updateAccount).toBe("function");
    await updateAccount({
      account_id: 11,
      name: "Customer care",
      locale: "en",
      auto_resolve_after: 720,
      auto_resolve_ignore_waiting: false,
      response_format: ResponseFormat.JSON,
    });

    expect(http.PATCH).toHaveBeenCalledWith("/api/v1/accounts/{account_id}", {
      params: { path: { account_id: 11 } },
      body: {
        name: "Customer care",
        locale: "en",
        auto_resolve_after: 720,
        auto_resolve_ignore_waiting: false,
      },
    });
  });

  it("supports the documented form-urlencoded account update variant", async () => {
    await updateAccount({
      account_id: 11,
      name: "Customer care",
      auto_resolve_ignore_waiting: false,
      body_format: "form_urlencoded",
      response_format: ResponseFormat.JSON,
    });

    const options = http.PATCH.mock.calls[0]?.[1] as { body: URLSearchParams; headers: HeadersInit };
    expect(options.body).toBeInstanceOf(URLSearchParams);
    expect(options.body.toString()).toBe("name=Customer+care&auto_resolve_ignore_waiting=false");
    expect(options.headers).toMatchObject({ "Content-Type": "application/x-www-form-urlencoded" });
  });

  it("returns permission errors without a false update result", async () => {
    expect(typeof updateAccount).toBe("function");
    http.PATCH.mockResolvedValueOnce({
      data: undefined,
      error: { message: "unauthorized" },
      response: new Response(null, { status: 401 }),
    });

    const result = await updateAccount({
      account_id: 11,
      name: "Customer care",
      response_format: ResponseFormat.JSON,
    });
    expect(result.content[0]?.text).toContain("Authentication failed");
    expect(result.structuredContent).toBeUndefined();
  });
});
