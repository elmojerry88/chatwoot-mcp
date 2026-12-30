import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({ GET: vi.fn() }));
vi.mock("../../src/services/chatwoot-client.js", () => ({ getClient: () => http }));

import {
  GetAgentConversationMetricsSchema,
  getAgentConversationMetrics,
} from "../../src/tools/reports/get-agent-conversation-metrics/index.js";

describe("agent conversation metrics V2 tool", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.GET.mockResolvedValue({
      data: [{ user_id: 6, open: 4, resolved: 12 }],
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
  });

  it("validates the agent type and optional user id", () => {
    expect(GetAgentConversationMetricsSchema.safeParse({ account_id: 9, type: "agent" }).success).toBe(true);
    expect(GetAgentConversationMetricsSchema.safeParse({ account_id: 9, type: "agent", user_id: "6" }).success).toBe(true);
    expect(GetAgentConversationMetricsSchema.safeParse({ account_id: 9, type: "account" }).success).toBe(false);
  });

  it("requests the canonical V2 agent metrics contract and returns its array", async () => {
    const result = await getAgentConversationMetrics({
      account_id: 9,
      type: "agent",
      user_id: "6",
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/reports/conversations/", {
      params: { path: { account_id: 9 }, query: { type: "agent", user_id: "6" } },
    });
    expect(result.structuredContent).toEqual({ data: [{ user_id: 6, open: 4, resolved: 12 }] });
  });
});
