import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({ GET: vi.fn(), POST: vi.fn() }));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClientApiClient: () => http,
}));

import * as createModule from "../../src/tools/client-conversations/create-a-conversation/index.js";
import * as listModule from "../../src/tools/client-conversations/list-all-contact-conversations/index.js";
import * as getModule from "../../src/tools/client-conversations/get-single-conversation/index.js";
import * as resolveModule from "../../src/tools/client-conversations/resolve-conversation/index.js";
import * as typingModule from "../../src/tools/client-conversations/toggle-typing-status/index.js";
import * as lastSeenModule from "../../src/tools/client-conversations/update-last-seen/index.js";

type ToolResult = {
  content: Array<{ text?: string }>;
  structuredContent?: unknown;
};
type ToolFunction = (input: Record<string, unknown>) => Promise<ToolResult>;
type InputSchema = { safeParse(value: unknown): { success: boolean } };

const CreateClientConversationSchema = createModule.CreateClientConversationSchema as InputSchema;
const createClientConversation = createModule.createClientConversation as ToolFunction;
const ListClientContactConversationsSchema = listModule.ListClientContactConversationsSchema as InputSchema;
const listClientContactConversations = listModule.listClientContactConversations as ToolFunction;
const GetClientConversationSchema = getModule.GetClientConversationSchema as InputSchema;
const getClientConversation = getModule.getClientConversation as ToolFunction;
const ResolveClientConversationSchema = resolveModule.ResolveClientConversationSchema as InputSchema;
const resolveClientConversation = resolveModule.resolveClientConversation as ToolFunction;
const ToggleClientTypingStatusSchema = typingModule.ToggleClientTypingStatusSchema as InputSchema;
const toggleClientTypingStatus = typingModule.toggleClientTypingStatus as ToolFunction;
const UpdateClientLastSeenSchema = lastSeenModule.UpdateClientLastSeenSchema as InputSchema;
const updateClientLastSeen = lastSeenModule.updateClientLastSeen as ToolFunction;

const conversation = {
  id: 23,
  status: "open",
  inbox_id: 5,
};
const identity = {
  inbox_identifier: "website-token",
  contact_identifier: "contact-source-7",
  identifier_hash: "synthetic-hmac",
};
const ok = (data: unknown = conversation) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(ok([conversation]));
  http.POST.mockResolvedValue(ok(conversation));
});

describe("Client API conversation tools", () => {
  it("validates Client API identities and typing status", () => {
    expect(typeof CreateClientConversationSchema?.safeParse).toBe("function");
    expect(typeof ListClientContactConversationsSchema?.safeParse).toBe("function");
    expect(typeof GetClientConversationSchema?.safeParse).toBe("function");
    expect(typeof ResolveClientConversationSchema?.safeParse).toBe("function");
    expect(typeof ToggleClientTypingStatusSchema?.safeParse).toBe("function");
    expect(typeof UpdateClientLastSeenSchema?.safeParse).toBe("function");

    expect(
      ListClientContactConversationsSchema.safeParse({
        inbox_identifier: "inbox",
        contact_identifier: "contact",
      }).success
    ).toBe(true);
    expect(
      GetClientConversationSchema.safeParse({
        ...identity,
        conversation_id: 23,
      }).success
    ).toBe(true);
    expect(
      ToggleClientTypingStatusSchema.safeParse({
        ...identity,
        conversation_id: 23,
        typing_status: "off",
      }).success
    ).toBe(true);
    expect(
      ToggleClientTypingStatusSchema.safeParse({
        ...identity,
        conversation_id: 23,
        typing_status: "typing",
      }).success
    ).toBe(false);
  });

  it("creates a public conversation with the optional identity hash", async () => {
    expect(typeof createClientConversation).toBe("function");
    await createClientConversation({
      ...identity,
      custom_attributes: { order_id: "order-8" },
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "contact-source-7",
          },
          query: { identifier_hash: "synthetic-hmac" },
        },
        body: { custom_attributes: { order_id: "order-8" } },
      }
    );
  });

  it("lists conversations for the public contact identity", async () => {
    expect(typeof listClientContactConversations).toBe("function");
    await listClientContactConversations({ ...identity, response_format: ResponseFormat.JSON });

    expect(http.GET).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "contact-source-7",
          },
          query: { identifier_hash: "synthetic-hmac" },
        },
      }
    );
  });

  it("gets one public conversation with all identity path parameters", async () => {
    expect(typeof getClientConversation).toBe("function");
    await getClientConversation({
      ...identity,
      conversation_id: 23,
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "contact-source-7",
            conversation_id: 23,
          },
          query: { identifier_hash: "synthetic-hmac" },
        },
      }
    );
  });

  it("resolves a public conversation using the documented toggle route", async () => {
    expect(typeof resolveClientConversation).toBe("function");
    await resolveClientConversation({
      ...identity,
      conversation_id: 23,
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_status",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "contact-source-7",
            conversation_id: 23,
          },
          query: { identifier_hash: "synthetic-hmac" },
        },
      }
    );
  });

  it("sets typing status in both documented query and body locations", async () => {
    expect(typeof toggleClientTypingStatus).toBe("function");
    await toggleClientTypingStatus({
      ...identity,
      conversation_id: 23,
      typing_status: "on",
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/toggle_typing",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "contact-source-7",
            conversation_id: 23,
          },
          query: {
            identifier_hash: "synthetic-hmac",
            typing_status: "on",
          },
        },
        body: { typing_status: "on" },
      }
    );
  });

  it("updates last seen without a request body", async () => {
    expect(typeof updateClientLastSeen).toBe("function");
    await updateClientLastSeen({
      ...identity,
      conversation_id: 23,
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith(
      "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}/conversations/{conversation_id}/update_last_seen",
      {
        params: {
          path: {
            inbox_identifier: "website-token",
            contact_identifier: "contact-source-7",
            conversation_id: 23,
          },
          query: { identifier_hash: "synthetic-hmac" },
        },
      }
    );
  });

  it("returns a permission error without a success result", async () => {
    expect(typeof getClientConversation).toBe("function");
    http.GET.mockResolvedValueOnce({
      data: undefined,
      error: { message: "unauthorized" },
      response: new Response(null, { status: 401 }),
    });
    const result = await getClientConversation({
      ...identity,
      conversation_id: 23,
      response_format: ResponseFormat.JSON,
    });
    expect(result.content[0]?.text).toContain("Authentication failed");
    expect(result.structuredContent).toBeUndefined();
  });
});
