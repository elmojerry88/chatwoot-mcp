import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({ POST: vi.fn() }));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: () => http,
}));

import {
  AssignConversationSchema,
  assignConversation,
} from "../../src/tools/conversation-assignments/index.js";

const ok = (data: unknown) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.POST.mockResolvedValue(
    ok({ id: 17, name: "Agent", access_token: "synthetic-secret", pubsub_token: "synthetic-pubsub" })
  );
});

describe("assign conversation", () => {
  it("validates path IDs and the documented assignment payload", () => {
    expect(
      AssignConversationSchema.safeParse({
        account_id: 3,
        conversation_id: 17,
        assignee_id: 9,
      }).success
    ).toBe(true);
    expect(
      AssignConversationSchema.safeParse({
        account_id: 0,
        conversation_id: 17,
        team_id: 4,
      }).success
    ).toBe(false);
    expect(
      AssignConversationSchema.safeParse({
        account_id: 3,
        conversation_id: 17,
        unexpected: true,
      }).success
    ).toBe(false);
  });

  it("posts the assignment to the documented V1 route and omits user secrets", async () => {
    const result = await assignConversation({
      account_id: 3,
      conversation_id: 17,
      assignee_id: 9,
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/assignments",
      {
        params: { path: { account_id: 3, conversation_id: 17 } },
        body: { assignee_id: 9 },
      }
    );
    expect(result.structuredContent).toEqual({ id: 17, name: "Agent" });
    expect(result.content[0]?.text).not.toContain("synthetic-secret");
  });

  it("returns a 404 error without fabricating assignment data", async () => {
    http.POST.mockResolvedValueOnce({
      data: undefined,
      error: { message: "not found" },
      response: new Response(null, { status: 404 }),
    });

    const result = await assignConversation({
      account_id: 3,
      conversation_id: 17,
      team_id: 4,
      response_format: ResponseFormat.JSON,
    });
    expect(result.content[0]?.text).toContain("Resource not found");
    expect(result.structuredContent).toBeUndefined();
  });
});
