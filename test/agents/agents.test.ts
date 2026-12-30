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

import * as getAgentsModule from "../../src/tools/agents/get-account-agents/index.js";
import * as addAgentModule from "../../src/tools/agents/add-new-agent-to-account/index.js";
import * as updateAgentModule from "../../src/tools/agents/update-agent-in-account/index.js";
import * as deleteAgentModule from "../../src/tools/agents/delete-agent-from-account/index.js";

type ToolResult = {
  content: Array<{ text?: string }>;
  structuredContent?: unknown;
};
type ToolFunction = (input: Record<string, unknown>) => Promise<ToolResult>;
type InputSchema = {
  safeParse(value: unknown): { success: boolean };
};

const GetAccountAgentsSchema = getAgentsModule.GetAccountAgentsSchema as InputSchema;
const getAccountAgents = getAgentsModule.getAccountAgents as ToolFunction;
const AddNewAgentToAccountSchema = addAgentModule.AddNewAgentToAccountSchema as InputSchema;
const addNewAgentToAccount = addAgentModule.addNewAgentToAccount as ToolFunction;
const UpdateAgentInAccountSchema = updateAgentModule.UpdateAgentInAccountSchema as InputSchema;
const updateAgentInAccount = updateAgentModule.updateAgentInAccount as ToolFunction;
const DeleteAgentFromAccountSchema = deleteAgentModule.DeleteAgentFromAccountSchema as InputSchema;
const deleteAgentFromAccount = deleteAgentModule.deleteAgentFromAccount as ToolFunction;

const ok = (data: unknown = { id: 9, email: "agent@example.test" }) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(ok([{ id: 9, email: "agent@example.test" }]));
  http.POST.mockResolvedValue(ok({ id: 9, email: "agent@example.test" }));
  http.PATCH.mockResolvedValue(ok({ id: 9, email: "agent@example.test" }));
  http.DELETE.mockResolvedValue(ok(undefined));
});

describe("agent tools", () => {
  it("validates required IDs and documented agent payloads", () => {
    expect(typeof GetAccountAgentsSchema?.safeParse).toBe("function");
    expect(typeof AddNewAgentToAccountSchema?.safeParse).toBe("function");
    expect(typeof UpdateAgentInAccountSchema?.safeParse).toBe("function");
    expect(typeof DeleteAgentFromAccountSchema?.safeParse).toBe("function");
    expect(GetAccountAgentsSchema.safeParse({ account_id: 1 }).success).toBe(true);
    expect(GetAccountAgentsSchema.safeParse({ account_id: 0 }).success).toBe(false);
    expect(
      AddNewAgentToAccountSchema.safeParse({
        account_id: 1,
        name: "Ada Lovelace",
        email: "ada@example.test",
        role: "agent",
      }).success
    ).toBe(true);
    expect(
      AddNewAgentToAccountSchema.safeParse({
        account_id: 1,
        name: "Ada Lovelace",
        email: "ada@example.test",
        role: "owner",
      }).success
    ).toBe(false);
    expect(
      UpdateAgentInAccountSchema.safeParse({ account_id: 1, id: 9 }).success
    ).toBe(false);
    expect(DeleteAgentFromAccountSchema.safeParse({ account_id: 1, id: 9 }).success).toBe(
      true
    );
  });

  it("lists agents from the account agents route", async () => {
    expect(typeof getAccountAgents).toBe("function");
    const result = await getAccountAgents({
      account_id: 5,
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/agents", {
      params: { path: { account_id: 5 } },
    });
    expect(result.structuredContent).toEqual({
      data: [{ id: 9, email: "agent@example.test" }],
    });
  });

  it("creates an agent using the documented request payload", async () => {
    expect(typeof addNewAgentToAccount).toBe("function");
    await addNewAgentToAccount({
      account_id: 5,
      name: "Ada Lovelace",
      email: "ada@example.test",
      role: "agent",
      availability: "online",
      auto_offline: true,
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/agents", {
      params: { path: { account_id: 5 } },
      body: {
        name: "Ada Lovelace",
        email: "ada@example.test",
        role: "agent",
        availability: "online",
        auto_offline: true,
      },
    });
  });

  it("updates an agent using account and agent path IDs", async () => {
    expect(typeof updateAgentInAccount).toBe("function");
    await updateAgentInAccount({
      account_id: 5,
      id: 9,
      role: "administrator",
      availability: "busy",
      auto_offline: false,
      response_format: ResponseFormat.JSON,
    });

    expect(http.PATCH).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/agents/{id}",
      {
        params: { path: { account_id: 5, id: 9 } },
        body: { role: "administrator", availability: "busy", auto_offline: false },
      }
    );
  });

  it("deletes an agent without sending a request body", async () => {
    expect(typeof deleteAgentFromAccount).toBe("function");
    const result = await deleteAgentFromAccount({
      account_id: 5,
      id: 9,
      response_format: ResponseFormat.JSON,
    });

    expect(http.DELETE).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/agents/{id}", {
      params: { path: { account_id: 5, id: 9 } },
    });
    expect(result.structuredContent).toEqual({ success: true });
  });

  it("returns permission errors without pretending a mutation succeeded", async () => {
    expect(typeof addNewAgentToAccount).toBe("function");
    http.POST.mockResolvedValueOnce({
      data: undefined,
      error: { message: "forbidden" },
      response: new Response(null, { status: 403 }),
    });

    const result = await addNewAgentToAccount({
      account_id: 5,
      name: "Ada Lovelace",
      email: "ada@example.test",
      role: "agent",
      response_format: ResponseFormat.JSON,
    });
    expect(result.content[0]?.text).toContain("Permission denied");
    expect(result.structuredContent).toBeUndefined();
  });

  it("preserves useful network error details", async () => {
    http.GET.mockRejectedValueOnce(new Error("ETIMEDOUT"));

    const result = await getAccountAgents({
      account_id: 5,
      response_format: ResponseFormat.JSON,
    });

    expect(result.content[0]?.text).toContain("Request timed out");
  });
});
