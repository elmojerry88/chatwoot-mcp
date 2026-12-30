import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const { getClientMock } = vi.hoisted(() => ({ getClientMock: vi.fn() }));
vi.mock("../../src/services/chatwoot-client.js", () => ({ getClient: getClientMock }));

import {
  GetConversationSchema,
  ListConversationsSchema,
  getConversation,
  listConversations,
} from "../../src/tools/conversations.js";
import {
  CreateMessageSchema,
  ListMessagesSchema,
  createMessage,
  listMessages,
} from "../../src/tools/messages.js";

describe("original conversation and message tools", () => {
  beforeEach(() => {
    getClientMock.mockReset();
  });

  it("accepts and sends the documented conversation filters", async () => {
    const GET = vi.fn().mockResolvedValue({
      data: { data: { payload: [], meta: { current_page: 3, all_count: 18 } } },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET });
    const params = ListConversationsSchema.parse({
      account_id: 7,
      q: "refund",
      team_id: 12,
      labels: ["billing", "priority"],
      inbox_id: 4,
      assignee_type: "assigned",
      sort_by: "last_message_at_desc",
      page: 3,
      response_format: ResponseFormat.JSON,
    });

    await listConversations(params);

    expect(GET).toHaveBeenCalledWith("/api/v1/accounts/{account_id}/conversations", {
      params: {
        path: { account_id: 7 },
        query: {
          page: 3,
          status: "open",
          assignee_type: "assigned",
          inbox_id: 4,
          q: "refund",
          team_id: 12,
          labels: ["billing", "priority"],
          sort_by: "last_message_at_desc",
        },
      },
    });
  });

  it("preserves the original conversation detail route and response fields", async () => {
    const GET = vi.fn().mockResolvedValue({
      data: {
        id: 41,
        inbox_id: 4,
        status: "open",
        meta: {
          sender: { id: 21, name: "Mina", email: "mina@example.test", phone_number: "+100000001" },
          assignee: { id: 8, name: "Agent", email: "agent@example.test" },
        },
        unread_count: 2,
        last_activity_at: 1_700_000_000,
        messages_count: 9,
        labels: ["billing"],
        custom_attributes: { plan: "pro" },
      },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET });
    const params = GetConversationSchema.parse({
      account_id: 7,
      conversation_id: 41,
      response_format: ResponseFormat.JSON,
    });

    const result = await getConversation(params);

    expect(GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}",
      { params: { path: { account_id: 7, conversation_id: 41 } } }
    );
    expect(result.structuredContent).toMatchObject({
      id: 41,
      labels: ["billing"],
      custom_attributes: { plan: "pro" },
      contact: { id: 21, phone_number: "+100000001" },
      assignee: { id: 8, email: "agent@example.test" },
    });
  });

  it("sends documented after and before message cursors", async () => {
    const GET = vi.fn().mockResolvedValue({
      data: { payload: [] },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ GET });
    const params = ListMessagesSchema.parse({
      account_id: 7,
      conversation_id: 41,
      after: 102,
      before: 204,
      response_format: ResponseFormat.JSON,
    });

    await listMessages(params);

    expect(GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages",
      {
        params: {
          path: { account_id: 7, conversation_id: 41 },
          query: { after: 102, before: 204 },
        },
      }
    );
  });

  it("sends all documented JSON message fields, including template parameters", async () => {
    const POST = vi.fn().mockResolvedValue({
      data: { id: 77, content: "Payment received", message_type: "outgoing", private: false },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ POST });
    const message = {
      account_id: 7,
      conversation_id: 41,
      content: "Payment received",
      message_type: "outgoing" as const,
      private: false,
      content_type: "text" as const,
      content_attributes: { in_reply_to: 55 },
      source_id: "external-77",
      sender_type: "AgentBot" as const,
      sender_id: 9,
      echo_id: "echo-77",
      campaign_id: 3,
      template_params: {
        name: "receipt",
        category: "UTILITY" as const,
        language: "en_US",
        content_mode: "rendered" as const,
        processed_params: {
          body: { "1": "A-77" },
          header: { media_url: "https://files.example.test/receipt.png", media_type: "image" as const },
          buttons: [{ type: "url" as const, parameter: "receipt/77" }],
        },
      },
    };
    const params = CreateMessageSchema.parse({ ...message, response_format: ResponseFormat.JSON });

    await createMessage(params);

    expect(POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: {
          content: "Payment received",
          message_type: "outgoing",
          private: false,
          content_type: "text",
          content_attributes: { in_reply_to: 55 },
          source_id: "external-77",
          sender_type: "AgentBot",
          sender_id: 9,
          echo_id: "echo-77",
          campaign_id: 3,
          template_params: {
            name: "receipt",
            category: "UTILITY",
            language: "en_US",
            content_mode: "rendered",
            processed_params: {
              body: { "1": "A-77" },
              header: { media_url: "https://files.example.test/receipt.png", media_type: "image" },
              buttons: [{ type: "url", parameter: "receipt/77" }],
            },
          },
        },
      }
    );
  });

  it("uses inline bytes for multipart attachments and rejects filesystem paths", async () => {
    const POST = vi.fn().mockResolvedValue({
      data: { id: 78, content: "Screenshot", message_type: "outgoing", private: false },
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    getClientMock.mockReturnValue({ POST });
    const params = CreateMessageSchema.parse({
      account_id: 7,
      conversation_id: 41,
      content: "Screenshot",
      attachments: [{ filename: "proof.png", content_type: "image/png", data_base64: "aGVsbG8=" }],
      response_format: ResponseFormat.JSON,
    });

    await createMessage(params);

    const request = POST.mock.calls[0]?.[1] as { body: FormData };
    expect(request.body).toBeInstanceOf(FormData);
    expect(request.body.get("content")).toBe("Screenshot");
    const attachment = request.body.get("attachments[]");
    expect(attachment).toBeInstanceOf(Blob);
    expect(await (attachment as Blob).text()).toBe("hello");
    expect(() => CreateMessageSchema.parse({
      account_id: 7,
      conversation_id: 41,
      content: "x",
      attachment_file_path: "/etc/passwd",
    })).toThrow();
  });

  it("fails closed when JSON-only template parameters are combined with multipart attachments", () => {
    expect(() => CreateMessageSchema.parse({
      account_id: 7,
      conversation_id: 41,
      content: "Template",
      attachments: [{ filename: "proof.png", content_type: "image/png", data_base64: "aGVsbG8=" }],
      template_params: {
        name: "receipt",
        category: "UTILITY",
        language: "en_US",
        processed_params: { body: { "1": "A-77" } },
      },
    })).toThrow(/multipart/i);
  });
});
