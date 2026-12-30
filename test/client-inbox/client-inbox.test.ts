import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({ GET: vi.fn() }));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClientApiClient: () => http,
}));

import {
  GetDetailsOfAnInboxSchema,
  getDetailsOfAnInbox,
} from "../../src/tools/client-inbox/index.ts";

const ok = (data: unknown) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(
    ok({
      identifier: "inbox_test_123",
      name: "Support",
      timezone: "UTC",
      working_hours_enabled: false,
    })
  );
});

describe("Client API inbox details", () => {
  it("validates a non-empty inbox identifier", () => {
    expect(GetDetailsOfAnInboxSchema.safeParse({ inbox_identifier: "inbox_123" }).success).toBe(true);
    expect(GetDetailsOfAnInboxSchema.safeParse({ inbox_identifier: "" }).success).toBe(false);
    expect(GetDetailsOfAnInboxSchema.safeParse({ inbox_identifier: 123 }).success).toBe(false);
  });

  it("gets the public inbox details from the documented V1 route", async () => {
    const result = await getDetailsOfAnInbox({
      inbox_identifier: "inbox_test_123",
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}",
      { params: { path: { inbox_identifier: "inbox_test_123" } } }
    );
    expect(result.structuredContent).toEqual({
      identifier: "inbox_test_123",
      name: "Support",
      timezone: "UTC",
      working_hours_enabled: false,
    });
  });

  it("returns a useful 404 error without fabricating inbox data", async () => {
    http.GET.mockResolvedValueOnce({
      data: undefined,
      error: { message: "not found" },
      response: new Response(null, { status: 404 }),
    });

    const result = await getDetailsOfAnInbox({
      inbox_identifier: "missing",
      response_format: ResponseFormat.JSON,
    });

    expect(result.content[0]?.text).toContain("Resource not found");
    expect(result.structuredContent).toBeUndefined();
  });
});
