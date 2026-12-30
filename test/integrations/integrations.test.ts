import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: () => http,
}));

import * as listModule from "../../src/tools/integrations/get-details-of-all-integrations/index.js";
import * as createModule from "../../src/tools/integrations/create-an-integration-hook/index.js";
import * as updateModule from "../../src/tools/integrations/update-an-integrations-hook/index.js";
import * as deleteModule from "../../src/tools/integrations/delete-an-integration-hook/index.js";

type ToolResult = {
  content: Array<{ text?: string }>;
  structuredContent?: unknown;
};
type ToolFunction = (input: Record<string, unknown>) => Promise<ToolResult>;
type InputSchema = { safeParse(value: unknown): { success: boolean } };

const ListIntegrationAppsSchema = listModule.ListIntegrationAppsSchema as InputSchema;
const listIntegrationApps = listModule.listIntegrationApps as ToolFunction;
const CreateIntegrationHookSchema = createModule.CreateIntegrationHookSchema as InputSchema;
const createIntegrationHook = createModule.createIntegrationHook as ToolFunction;
const UpdateIntegrationHookSchema = updateModule.UpdateIntegrationHookSchema as InputSchema;
const updateIntegrationHook = updateModule.updateIntegrationHook as ToolFunction;
const DeleteIntegrationHookSchema = deleteModule.DeleteIntegrationHookSchema as InputSchema;
const deleteIntegrationHook = deleteModule.deleteIntegrationHook as ToolFunction;

const ok = (data: unknown = { id: "hook-2", status: true }) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(ok({ payload: [{ id: "slack", name: "Slack" }] }));
  http.POST.mockResolvedValue(ok({ id: "hook-2", status: true }));
  http.PATCH.mockResolvedValue(ok({ id: "hook-2", status: false }));
  http.DELETE.mockResolvedValue(ok(undefined));
});

describe("integration tools", () => {
  it("validates account and hook IDs and documented payload types", () => {
    expect(typeof ListIntegrationAppsSchema?.safeParse).toBe("function");
    expect(typeof CreateIntegrationHookSchema?.safeParse).toBe("function");
    expect(typeof UpdateIntegrationHookSchema?.safeParse).toBe("function");
    expect(typeof DeleteIntegrationHookSchema?.safeParse).toBe("function");

    expect(ListIntegrationAppsSchema.safeParse({ account_id: 6 }).success).toBe(true);
    expect(ListIntegrationAppsSchema.safeParse({ account_id: 0 }).success).toBe(false);
    expect(
      CreateIntegrationHookSchema.safeParse({
        account_id: 6,
        app_id: 3,
        inbox_id: 8,
        status: 1,
        settings: { endpoint: "https://example.test/hook" },
      }).success
    ).toBe(true);
    expect(DeleteIntegrationHookSchema.safeParse({ account_id: 6, hook_id: 0 }).success).toBe(
      false
    );
  });

  it("lists integration apps from the account integrations route", async () => {
    expect(typeof listIntegrationApps).toBe("function");
    const result = await listIntegrationApps({
      account_id: 6,
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/integrations/apps",
      { params: { path: { account_id: 6 } } }
    );
    expect(result.structuredContent).toEqual({
      payload: [{ id: "slack", name: "Slack" }],
    });
  });

  it("creates an integration hook with the documented body", async () => {
    expect(typeof createIntegrationHook).toBe("function");
    await createIntegrationHook({
      account_id: 6,
      app_id: 3,
      inbox_id: 8,
      status: 1,
      settings: { endpoint: "https://example.test/hook" },
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/integrations/hooks",
      {
        params: { path: { account_id: 6 } },
        body: {
          app_id: 3,
          inbox_id: 8,
          status: 1,
          settings: { endpoint: "https://example.test/hook" },
        },
      }
    );
  });

  it("updates a hook using account and hook path IDs", async () => {
    expect(typeof updateIntegrationHook).toBe("function");
    await updateIntegrationHook({
      account_id: 6,
      hook_id: 2,
      status: 0,
      settings: { enabled: false },
      response_format: ResponseFormat.JSON,
    });

    expect(http.PATCH).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/integrations/hooks/{hook_id}",
      {
        params: { path: { account_id: 6, hook_id: 2 } },
        body: { status: 0, settings: { enabled: false } },
      }
    );
  });

  it("deletes a hook without a body and reports success for the empty response", async () => {
    expect(typeof deleteIntegrationHook).toBe("function");
    const result = await deleteIntegrationHook({
      account_id: 6,
      hook_id: 2,
      response_format: ResponseFormat.JSON,
    });

    expect(http.DELETE).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/integrations/hooks/{hook_id}",
      { params: { path: { account_id: 6, hook_id: 2 } } }
    );
    expect(result.structuredContent).toEqual({ success: true });
  });

  it("returns an API error without a false success payload", async () => {
    expect(typeof createIntegrationHook).toBe("function");
    http.POST.mockResolvedValueOnce({
      data: undefined,
      error: { message: "unauthorized" },
      response: new Response(null, { status: 401 }),
    });

    const result = await createIntegrationHook({
      account_id: 6,
      response_format: ResponseFormat.JSON,
    });
    expect(result.content[0]?.text).toContain("Authentication failed");
    expect(result.structuredContent).toBeUndefined();
  });
});
