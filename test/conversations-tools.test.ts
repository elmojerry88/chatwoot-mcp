import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../src/constants.js";

const http = vi.hoisted(() => ({
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
}));

vi.mock("../src/services/chatwoot-client.js", () => ({
  getClient: () => http,
}));

import {
  getConversationListMetadata,
  GetConversationListMetadataSchema,
} from "../src/tools/conversations/conversationlistmeta/index.js";
import {
  createConversation,
  CreateConversationSchema,
} from "../src/tools/conversations/newconversation/index.js";
import { filterConversations } from "../src/tools/conversations/conversationfilter/index.js";
import { updateConversation } from "../src/tools/conversations/update-conversation/index.js";
import { toggleConversationStatus } from "../src/tools/conversations/toggle-status-of-a-conversation/index.js";
import { toggleConversationPriority } from "../src/tools/conversations/toggle-priority-of-a-conversation/index.js";
import { toggleConversationTypingStatus } from "../src/tools/conversations/toggle-typing-status-of-a-conversation/index.js";
import { updateConversationLastSeen } from "../src/tools/conversations/conversationupdatelastseen/index.js";
import {
  updateConversationCustomAttributes,
  UpdateConversationCustomAttributesSchema,
} from "../src/tools/conversations/update-custom-attributes-of-a-conversation/index.js";
import { destroyConversationCustomAttributes } from "../src/tools/conversations/destroy-custom-attributes-of-a-conversation/index.js";
import { listConversationLabels } from "../src/tools/conversations/list-all-labels-of-a-conversation/index.js";
import { addConversationLabels } from "../src/tools/conversations/conversation-add-labels/index.js";
import { getConversationReportingEvents } from "../src/tools/conversations/get-conversation-reporting-events/index.js";

const ok = (data: unknown = { ok: true }) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

const base = { account_id: 7, response_format: ResponseFormat.JSON };
const conversation = { ...base, conversation_id: 41 };

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(ok({ payload: ["returns data"] }));
  http.POST.mockResolvedValue(ok({ payload: ["returns data"] }));
  http.PATCH.mockResolvedValue(ok({ id: 41 }));
});

describe("conversation tools", () => {
  it("validates documented inputs and defaults", () => {
    expect(
      GetConversationListMetadataSchema.parse({ account_id: 7 }).status
    ).toBe("open");
    expect(
      CreateConversationSchema.safeParse({ account_id: 7, source_id: "inbox-source" }).success
    ).toBe(true);
    expect(
      CreateConversationSchema.safeParse({ account_id: 7 }).success
    ).toBe(false);
    expect(
      UpdateConversationCustomAttributesSchema.parse({
        ...conversation,
        custom_attributes: { order_id: 123 },
      }).merge
    ).toBe(false);
  });

  it("gets metadata from the V1 conversations meta route", async () => {
    await getConversationListMetadata({
      ...base,
      status: "open",
      response_format: ResponseFormat.JSON,
    });
    expect(http.GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/meta",
      {
        params: { path: { account_id: 7 }, query: { status: "open" } },
      }
    );
  });

  it("creates conversations with the documented body", async () => {
    await createConversation({
      ...base,
      source_id: "inbox-source",
      inbox_id: 3,
    });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations",
      {
        params: { path: { account_id: 7 } },
        body: { source_id: "inbox-source", inbox_id: 3 },
      }
    );
  });

  it("filters conversations using the V1 route, query, and payload", async () => {
    const payload = [
      { attribute_key: "status", filter_operator: "equal_to", values: ["open"] },
    ];
    await filterConversations({
      ...base,
      page: 2,
      sort_by: "last_activity_at_desc",
      payload,
    });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/filter",
      {
        params: {
          path: { account_id: 7 },
          query: { page: 2, sort_by: "last_activity_at_desc" },
        },
        body: { payload },
      }
    );
  });

  it("patches conversation priority and SLA policy", async () => {
    await updateConversation({ ...conversation, priority: "high", sla_policy_id: 8 });
    expect(http.PATCH).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: { priority: "high", sla_policy_id: 8 },
      }
    );
  });

  it("sets conversation status and optional snooze time", async () => {
    await toggleConversationStatus({
      ...conversation,
      status: "snoozed",
      snoozed_until: 1_800_000_000,
    });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_status",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: { status: "snoozed", snoozed_until: 1_800_000_000 },
      }
    );
  });

  it("sets conversation priority", async () => {
    await toggleConversationPriority({ ...conversation, priority: "urgent" });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_priority",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: { priority: "urgent" },
      }
    );
  });

  it("sets typing status and privacy", async () => {
    await toggleConversationTypingStatus({
      ...conversation,
      typing_status: "on",
      is_private: true,
    });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_typing_status",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: { typing_status: "on", is_private: true },
      }
    );
  });

  it("updates last seen without a request body", async () => {
    await updateConversationLastSeen(conversation);
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/update_last_seen",
      { params: { path: { account_id: 7, conversation_id: 41 } } }
    );
  });

  it("updates custom attributes and the merge option", async () => {
    await updateConversationCustomAttributes({
      ...conversation,
      custom_attributes: { order_id: 42 },
      merge: true,
    });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/custom_attributes",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: { custom_attributes: { order_id: 42 }, merge: true },
      }
    );
  });

  it("removes selected custom attributes", async () => {
    await destroyConversationCustomAttributes({
      ...conversation,
      custom_attributes: ["order_id"],
    });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/destroy_custom_attributes",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: { custom_attributes: ["order_id"] },
      }
    );
  });

  it("lists conversation labels", async () => {
    await listConversationLabels(conversation);
    expect(http.GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/labels",
      { params: { path: { account_id: 7, conversation_id: 41 } } }
    );
  });

  it("adds conversation labels", async () => {
    await addConversationLabels({ ...conversation, labels: ["billing", "support"] });
    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/labels",
      {
        params: { path: { account_id: 7, conversation_id: 41 } },
        body: { labels: ["billing", "support"] },
      }
    );
  });

  it("gets reporting events for a conversation", async () => {
    await getConversationReportingEvents(conversation);
    expect(http.GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/reporting_events",
      { params: { path: { account_id: 7, conversation_id: 41 } } }
    );
  });

  it("returns API errors in the MCP text content", async () => {
    http.GET.mockResolvedValueOnce({
      data: undefined,
      error: { message: "unauthorized" },
      response: new Response(null, { status: 401 }),
    });
    const result = await listConversationLabels(conversation);
    expect(result.content[0]?.text).toContain("Authentication failed");
    expect(result.structuredContent).toBeUndefined();
  });
});
