import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientMock } = vi.hoisted(() => ({
  getClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: getClientMock,
}));

import {
  DeleteMessageSchema,
  UpdateMessageStatusSchema,
  deleteMessage,
  updateMessageStatus,
} from "../../src/tools/messages/index.js";

describe("message status and delete tools", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("validates the documented message statuses and optional error text", () => {
    expect(
      UpdateMessageStatusSchema.parse({
        account_id: 2,
        conversation_id: 10,
        message_id: 40,
        status: "failed",
        external_error: "Delivery failed",
      })
    ).toMatchObject({ status: "failed", external_error: "Delivery failed" });

    expect(() =>
      UpdateMessageStatusSchema.parse({
        account_id: 2,
        conversation_id: 10,
        message_id: 40,
        status: "queued",
      })
    ).toThrow();
    expect(() =>
      DeleteMessageSchema.parse({
        account_id: 2,
        conversation_id: 10,
        message_id: 40,
        unexpected: true,
      })
    ).toThrow();
  });

  it("PATCHes the documented path with the status body", async () => {
    const patch = vi.fn().mockResolvedValue({
      data: { id: 40, status: "read", content: "Hello" },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ PATCH: patch });

    const result = await updateMessageStatus({
      account_id: 2,
      conversation_id: 10,
      message_id: 40,
      status: "read",
      response_format: "markdown",
    });

    expect(patch).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}",
      {
        params: { path: { account_id: 2, conversation_id: 10, message_id: 40 } },
        body: { status: "read" },
      }
    );
    expect(result.structuredContent).toMatchObject({ id: 40, status: "read" });
    expect(result.content[0].text).toContain("status updated to read");
  });

  it("treats a bodyless 200 DELETE as success", async () => {
    const remove = vi.fn().mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ DELETE: remove });

    const result = await deleteMessage({
      account_id: 2,
      conversation_id: 10,
      message_id: 40,
      response_format: "markdown",
    });

    expect(remove).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages/{message_id}",
      { params: { path: { account_id: 2, conversation_id: 10, message_id: 40 } } }
    );
    expect(result.structuredContent).toEqual({
      message_id: 40,
      conversation_id: 10,
      status: 200,
    });
    expect(result.content[0].text).toContain("Message #40 deleted");
  });

  it("returns a useful error when an update is rejected", async () => {
    const patch = vi.fn().mockResolvedValue({
      data: undefined,
      error: { description: "not found" },
      response: new Response(null, { status: 404 }),
    });
    getClientMock.mockReturnValue({ PATCH: patch });

    const result = await updateMessageStatus({
      account_id: 2,
      conversation_id: 10,
      message_id: 40,
      status: "delivered",
      response_format: "markdown",
    });

    expect(result.content[0].text).toContain("Resource not found");
  });
});
