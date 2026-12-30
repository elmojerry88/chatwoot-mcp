import { beforeEach, describe, expect, it, vi } from "vitest";

const { getClientApiClientMock } = vi.hoisted(() => ({
  getClientApiClientMock: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClientApiClient: getClientApiClientMock,
}));

const loadClientMessages = () =>
  import("../../src/tools/client-messages/index.js").catch(() => null);

const messageFixture = {
  id: 31,
  content: "Hello from the website widget",
  message_type: 0,
  content_type: "text",
  content_attributes: {},
  created_at: 1_800_000_000,
  conversation_id: 18,
  attachments: [],
  sender: { id: 12, name: "Visitor", type: "contact" },
};

describe("Client API message tools", () => {
  beforeEach(() => {
    getClientApiClientMock.mockReset();
  });

  it("lists messages from the public conversation route with the optional identity hash", async () => {
    const tools = await loadClientMessages();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const get = vi.fn().mockResolvedValue({
      data: [messageFixture],
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientApiClientMock.mockReturnValue({ GET: get });

    const result = await tools.listAllConversationMessages({
      inbox_identifier: "website-token",
      contact_identifier: "visitor-12",
      conversation_id: 18,
      identifier_hash: "synthetic-hmac",
      response_format: "json",
    });

    expect(get).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "visitor-12",
            conversation_id: 18,
          },
          query: { identifier_hash: "synthetic-hmac" },
        },
      }
    );
    expect(result.structuredContent).toEqual({ conversation_id: 18, messages: [messageFixture] });
  });

  it("creates a public message with the documented JSON fields", async () => {
    const tools = await loadClientMessages();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const post = vi.fn().mockResolvedValue({
      data: messageFixture,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientApiClientMock.mockReturnValue({ POST: post });

    const result = await tools.createClientMessage({
      inbox_identifier: "website-token",
      contact_identifier: "visitor-12",
      conversation_id: 18,
      content: "Hello from the website widget",
      echo_id: "local-message-1",
      response_format: "json",
    });

    expect(post).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "visitor-12",
            conversation_id: 18,
          },
        },
        body: { content: "Hello from the website widget", echo_id: "local-message-1" },
      }
    );
    expect(result.structuredContent).toEqual(messageFixture);
  });

  it("updates submitted values through the documented message PATCH route", async () => {
    const tools = await loadClientMessages();
    expect(tools).not.toBeNull();
    if (!tools) return;

    const patch = vi.fn().mockResolvedValue({
      data: { ...messageFixture, content_attributes: { submitted_values: { value: "Order 42" } } },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientApiClientMock.mockReturnValue({ PATCH: patch });

    const result = await tools.updateClientMessage({
      inbox_identifier: "website-token",
      contact_identifier: "visitor-12",
      conversation_id: 18,
      message_id: 31,
      submitted_values: { name: "order_number", value: "Order 42" },
      response_format: "json",
    });

    expect(patch).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/messages/{message_id}",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "visitor-12",
            conversation_id: 18,
            message_id: 31,
          },
        },
        body: { submitted_values: { name: "order_number", value: "Order 42" } },
      }
    );
    expect(result.structuredContent).toMatchObject({ id: 31, conversation_id: 18 });
  });

  it("accepts documented message fields and rejects unknown fields", async () => {
    const tools = await loadClientMessages();
    expect(tools).not.toBeNull();
    if (!tools) return;

    expect(
      tools.CreateClientMessageSchema.parse({
        inbox_identifier: "website-token",
        contact_identifier: "visitor-12",
        conversation_id: 18,
        content: "Hello",
        echo_id: "local-1",
      })
    ).toMatchObject({ content: "Hello", echo_id: "local-1" });
    expect(() =>
      tools.UpdateClientMessageSchema.parse({
        inbox_identifier: "website-token",
        contact_identifier: "visitor-12",
        conversation_id: 18,
        message_id: 31,
        content: "not in the update payload",
      })
    ).toThrow();
  });
});
