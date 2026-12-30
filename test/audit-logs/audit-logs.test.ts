import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

import {
  GetAccountAuditLogsSchema,
  getAccountAuditLogs,
} from "../../src/tools/audit-logs/index.js";

describe("account audit log schema", () => {
  it("applies documented pagination and sort defaults", () => {
    expect(GetAccountAuditLogsSchema.parse({ account_id: 6 })).toMatchObject({
      account_id: 6,
      page: 1,
      sort: "desc",
      response_format: "markdown",
    });
  });

  it("validates the sort enum and string array types", () => {
    expect(() =>
      GetAccountAuditLogsSchema.parse({ account_id: 6, sort: "newest" })
    ).toThrow();
    expect(() =>
      GetAccountAuditLogsSchema.parse({ account_id: 6, types: ["Inbox", 4] })
    ).toThrow();
    expect(
      GetAccountAuditLogsSchema.parse({ account_id: 6, sort: "asc", types: ["Inbox"] })
    ).toMatchObject({ sort: "asc", types: ["Inbox"] });
  });
});

describe("account audit log tool", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("GETs the V1 audit log route with the documented path and query parameters", async () => {
    const auditLogs = {
      per_page: 25,
      total_entries: 81,
      current_page: 2,
      audit_logs: [
        {
          id: 31,
          auditable_type: "Inbox",
          action: "update",
          username: "agent@example.test",
          created_at: 1755388800,
        },
      ],
    };
    const get = vi.fn().mockResolvedValue({
      data: auditLogs,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const response = await getAccountAuditLogs({
      account_id: 6,
      page: 2,
      q: "agent@example.test",
      types: ["Inbox", "Contact"],
      since: 1755388800,
      until: 1755993599,
      sort: "asc",
      response_format: "json",
    });

    expect(get).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/audit_logs", {
      params: {
        path: { account_id: 6 },
        query: {
          page: 2,
          q: "agent@example.test",
          types: ["Inbox", "Contact"],
          since: 1755388800,
          until: 1755993599,
          sort: "asc",
        },
      },
    });
    expect(response.structuredContent).toEqual(auditLogs);
    expect(response.content[0].text).toContain('"total_entries": 81');
  });

  it("returns the shared error message when audit logs are not enabled or permitted", async () => {
    const get = vi.fn().mockResolvedValue({
      data: undefined,
      error: { description: "Feature unavailable" },
      response: new Response(null, { status: 422 }),
    });
    getClientMock.mockReturnValue({ GET: get });

    const response = await getAccountAuditLogs({
      account_id: 6,
      response_format: "markdown",
    });
    expect(response.content[0].text).toContain("Validation failed");
  });
});
