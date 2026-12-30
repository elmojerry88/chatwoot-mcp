import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({ GET: vi.fn() }));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: () => http,
}));

import * as reportingEvents from "../../src/tools/reports/get-account-reporting-events/index.js";
import * as statistics from "../../src/tools/reports/list-all-conversation-statistics/index.js";
import * as statisticsSummary from "../../src/tools/reports/list-all-conversation-statistics-summary/index.js";
import * as csvSummary from "../../src/tools/reports/downloadconversationsummary/index.js";
import * as accountConversationMetrics from "../../src/tools/reports/get-account-conversation-metrics/index.js";
import * as agentConversationMetrics from "../../src/tools/reports/get-agent-conversation-metrics/index.js";
import * as channelSummary from "../../src/tools/reports/get-channel-summary-report/index.js";
import * as inboxSummary from "../../src/tools/reports/get-inbox-summary-report/index.js";
import * as agentSummary from "../../src/tools/reports/get-agent-summary-report/index.js";
import * as teamSummary from "../../src/tools/reports/get-team-summary-report/index.js";
import * as firstResponseDistribution from "../../src/tools/reports/get-first-response-time-distribution/index.js";
import * as inboxLabelMatrix from "../../src/tools/reports/get-inbox-label-matrix/index.js";
import * as outgoingMessages from "../../src/tools/reports/get-outgoing-messages-count/index.js";

type ToolResult = {
  content: Array<{ type?: string; text?: string }>;
  structuredContent?: unknown;
};
type ToolFunction = (input: Record<string, unknown>) => Promise<ToolResult>;
type InputSchema = { safeParse(value: unknown): { success: boolean } };
type ModuleSurface = Record<string, unknown>;

function requireTool(module: ModuleSurface, name: string): ToolFunction {
  const tool = module[name];
  expect(typeof tool, `${name} should be exported`).toBe("function");
  return tool as ToolFunction;
}

function requireSchema(module: ModuleSurface, name: string): InputSchema {
  const schema = module[name];
  expect(typeof schema?.safeParse, `${name} should be exported`).toBe("function");
  return schema as InputSchema;
}

const success = (data: unknown) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(success({ ok: true }));
});

describe("reports tools", () => {
  it("validates the V1 reporting-events parameters and defaults page to one", () => {
    const schema = requireSchema(reportingEvents, "GetAccountReportingEventsSchema");
    expect(schema.safeParse({ account_id: 9 }).success).toBe(true);
    expect(schema.safeParse({ account_id: 9, page: 0 }).success).toBe(false);
    expect(schema.safeParse({ account_id: 9, unknown: true }).success).toBe(false);
  });

  it("gets reporting events through the V1 route with documented filters", async () => {
    const tool = requireTool(reportingEvents, "getAccountReportingEvents");
    const result = await tool({
      account_id: 9,
      since: "1700000000",
      until: "1700086400",
      inbox_id: 3,
      user_id: 4,
      name: "first_response",
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/reporting_events", {
      params: {
        path: { account_id: 9 },
        query: {
          page: 1,
          since: "1700000000",
          until: "1700086400",
          inbox_id: 3,
          user_id: 4,
          name: "first_response",
        },
      },
    });
    expect(result.structuredContent).toEqual({ ok: true });
  });

  it("lists date based conversation statistics through V2 with required enums", async () => {
    const schema = requireSchema(statistics, "ListAllConversationStatisticsSchema");
    expect(
      schema.safeParse({ account_id: 9, metric: "conversations_count", type: "account" }).success
    ).toBe(true);
    expect(
      schema.safeParse({ account_id: 9, metric: "bad_metric", type: "account" }).success
    ).toBe(false);

    const tool = requireTool(statistics, "listAllConversationStatistics");
    await tool({
      account_id: 9,
      metric: "incoming_messages_count",
      type: "inbox",
      id: "3",
      since: "1700000000",
      until: "1700086400",
      response_format: ResponseFormat.JSON,
    });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/reports", {
      params: {
        path: { account_id: 9 },
        query: {
          metric: "incoming_messages_count",
          type: "inbox",
          id: "3",
          since: "1700000000",
          until: "1700086400",
        },
      },
    });
  });

  it("gets conversation statistics summary through V2", async () => {
    const tool = requireTool(statisticsSummary, "listAllConversationStatisticsSummary");
    await tool({
      account_id: 9,
      type: "team",
      id: "8",
      since: "1700000000",
      until: "1700086400",
      response_format: ResponseFormat.JSON,
    });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/reports/summary", {
      params: {
        path: { account_id: 9 },
        query: { type: "team", id: "8", since: "1700000000", until: "1700086400" },
      },
    });
  });

  it("downloads the documented V2 CSV summary with numeric Unix timestamps", async () => {
    const csv = "conversations_count,12\n";
    http.GET.mockResolvedValueOnce(success(csv));
    const tool = requireTool(csvSummary, "downloadConversationSummary");
    const result = await tool({
      account_id: 9,
      since: 1700000000,
      until: 1700086400,
      business_hours: true,
      response_format: ResponseFormat.JSON,
    });
    expect(http.GET).toHaveBeenCalledWith(
      "/api/v2/accounts/{account_id}/reports/conversations_summary",
      {
        parseAs: "text",
        params: {
          path: { account_id: 9 },
          query: { since: 1700000000, until: 1700086400, business_hours: true },
        },
      }
    );
    expect(result.structuredContent).toEqual({ csv });
    expect(result.content[0]?.text).toBe(csv);
  });

  it("gets account conversation metrics only through the non-slashed V2 route", async () => {
    const tool = requireTool(accountConversationMetrics, "getAccountConversationMetrics");
    await tool({ account_id: 9, type: "account", response_format: ResponseFormat.JSON });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/reports/conversations", {
      params: { path: { account_id: 9 }, query: { type: "account" } },
    });
  });

  it("requests agent conversation metrics through the separate slashed V2 contract", async () => {
    http.GET.mockResolvedValueOnce(success([{ user_id: 6, open: 4 }]));
    const tool = requireTool(agentConversationMetrics, "getAgentConversationMetrics");
    const result = await tool({
      account_id: 9,
      type: "agent",
      user_id: "6",
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/reports/conversations/", {
      params: { path: { account_id: 9 }, query: { type: "agent", user_id: "6" } },
    });
    expect(result.structuredContent).toEqual({ data: [{ user_id: 6, open: 4 }] });
  });

  it("gets channel summary with its V2 query filters", async () => {
    const tool = requireTool(channelSummary, "getChannelSummaryReport");
    await tool({ account_id: 9, since: "2026-01-01", until: "2026-01-31", response_format: ResponseFormat.JSON });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/summary_reports/channel", {
      params: { path: { account_id: 9 }, query: { since: "2026-01-01", until: "2026-01-31" } },
    });
  });

  it("gets inbox summary and preserves the business-hours flag", async () => {
    const tool = requireTool(inboxSummary, "getInboxSummaryReport");
    await tool({ account_id: 9, business_hours: false, response_format: ResponseFormat.JSON });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/summary_reports/inbox", {
      params: { path: { account_id: 9 }, query: { business_hours: false } },
    });
  });

  it("gets agent summary from the documented summary_reports endpoint", async () => {
    const tool = requireTool(agentSummary, "getAgentSummaryReport");
    await tool({ account_id: 9, since: "1700000000", response_format: ResponseFormat.JSON });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/summary_reports/agent", {
      params: { path: { account_id: 9 }, query: { since: "1700000000" } },
    });
  });

  it("gets team summary from the documented summary_reports endpoint", async () => {
    const tool = requireTool(teamSummary, "getTeamSummaryReport");
    await tool({ account_id: 9, until: "1700086400", business_hours: true, response_format: ResponseFormat.JSON });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/summary_reports/team", {
      params: { path: { account_id: 9 }, query: { until: "1700086400", business_hours: true } },
    });
  });

  it("gets first response time distribution through the V2 reports route", async () => {
    const tool = requireTool(firstResponseDistribution, "getFirstResponseTimeDistribution");
    await tool({ account_id: 9, since: "1700000000", until: "1700086400", response_format: ResponseFormat.JSON });
    expect(http.GET).toHaveBeenCalledWith(
      "/api/v2/accounts/{account_id}/reports/first_response_time_distribution",
      { params: { path: { account_id: 9 }, query: { since: "1700000000", until: "1700086400" } } }
    );
  });

  it("passes inbox and label ID arrays to the matrix report unchanged", async () => {
    const tool = requireTool(inboxLabelMatrix, "getInboxLabelMatrix");
    await tool({
      account_id: 9,
      inbox_ids: [2, 5],
      label_ids: [7, 8],
      response_format: ResponseFormat.JSON,
    });
    expect(http.GET).toHaveBeenCalledWith("/api/v2/accounts/{account_id}/reports/inbox_label_matrix", {
      params: { path: { account_id: 9 }, query: { inbox_ids: [2, 5], label_ids: [7, 8] } },
    });
  });

  it("gets outgoing message counts for a documented grouping", async () => {
    const schema = requireSchema(outgoingMessages, "GetOutgoingMessagesCountSchema");
    expect(
      schema.safeParse({ account_id: 9, group_by: "agent" }).success
    ).toBe(true);
    expect(
      schema.safeParse({ account_id: 9, group_by: "conversation" }).success
    ).toBe(false);

    const tool = requireTool(outgoingMessages, "getOutgoingMessagesCount");
    await tool({ account_id: 9, group_by: "team", since: "1700000000", response_format: ResponseFormat.JSON });
    expect(http.GET).toHaveBeenCalledWith(
      "/api/v2/accounts/{account_id}/reports/outgoing_messages_count",
      { params: { path: { account_id: 9 }, query: { group_by: "team", since: "1700000000" } } }
    );
  });

  it("returns authorization failures without report data", async () => {
    http.GET.mockResolvedValueOnce({
      data: undefined,
      error: { message: "forbidden" },
      response: new Response(null, { status: 403 }),
    });
    const tool = requireTool(statistics, "listAllConversationStatistics");
    const result = await tool({
      account_id: 9,
      metric: "conversations_count",
      type: "account",
      response_format: ResponseFormat.JSON,
    });
    expect(result.structuredContent).toBeUndefined();
    expect(result.content[0]?.text).toContain("Permission denied");
  });
});
