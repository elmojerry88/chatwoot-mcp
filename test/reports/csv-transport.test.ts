import { afterEach, describe, expect, it, vi } from "vitest";
import { initializeClient } from "../../src/services/chatwoot-client.js";
import { downloadConversationSummary } from "../../src/tools/reports/downloadconversationsummary/index.js";
import { ResponseFormat } from "../../src/constants.js";

describe("conversation summary CSV transport", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("parses a synthetic text/csv HTTP response as text", async () => {
    const csv = "conversations_count,12\n";
    const fetchMock = vi.fn(async () => new Response(csv, {
      status: 200,
      headers: { "Content-Type": "text/csv; charset=utf-8" },
    }));
    vi.stubGlobal("fetch", fetchMock);
    await initializeClient({
      baseUrl: "https://chatwoot.example.test",
      apiAccessToken: "synthetic-application-token",
    });

    const result = await downloadConversationSummary({
      account_id: 9,
      since: 1700000000,
      until: 1700086400,
      response_format: ResponseFormat.JSON,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.structuredContent).toEqual({ csv });
    expect(result.content[0]?.text).toBe(csv);
  });
});
