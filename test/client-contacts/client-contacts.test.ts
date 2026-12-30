import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";
import * as createModule from "../../src/tools/client-contacts/create-a-contact/index.js";
import * as getModule from "../../src/tools/client-contacts/get-details-of-a-contact/index.js";
import * as updateModule from "../../src/tools/client-contacts/update-a-contact/index.js";

const mocks = vi.hoisted(() => ({
  getClientApiClient: vi.fn(),
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClientApiClient: mocks.getClientApiClient,
}));

type ToolResult = { content: Array<{ type: "text"; text: string }>; structuredContent?: Record<string, unknown> };
type ToolHandler = (input: Record<string, unknown>) => Promise<ToolResult>;

const json = ResponseFormat.JSON;
const contactResponse = {
  data: { id: 24, source_id: "client-source-24", name: "Ada", email: "ada@example.test", pubsub_token: "test-pubsub-token" },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

describe("Client API contact tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.GET.mockResolvedValue(contactResponse);
    mocks.POST.mockResolvedValue(contactResponse);
    mocks.PATCH.mockResolvedValue(contactResponse);
    mocks.getClientApiClient.mockReturnValue({
      GET: mocks.GET,
      POST: mocks.POST,
      PATCH: mocks.PATCH,
    });
  });

  it.each([
    {
      module: createModule,
      name: "createAContact",
      method: "POST",
      route: "/public/api/v1/inboxes/{inbox_identifier}/contacts",
      input: { inbox_identifier: "website-inbox-key", identifier: "client-source-24", name: "Ada", email: "ada@example.test", response_format: json },
      options: {
        params: { path: { inbox_identifier: "website-inbox-key" } },
        body: { identifier: "client-source-24", name: "Ada", email: "ada@example.test" },
      },
    },
    {
      module: getModule,
      name: "getDetailsOfAContact",
      method: "GET",
      route: "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}",
      input: { inbox_identifier: "website-inbox-key", contact_identifier: "client-source-24", response_format: json },
      options: { params: { path: { inbox_identifier: "website-inbox-key", contact_identifier: "client-source-24" } } },
    },
    {
      module: updateModule,
      name: "updateAContact",
      method: "PATCH",
      route: "/public/api/v1/inboxes/{inbox_identifier}/contacts/{contact_identifier}",
      input: { inbox_identifier: "website-inbox-key", contact_identifier: "client-source-24", name: "Ada Lovelace", response_format: json },
      options: {
        params: { path: { inbox_identifier: "website-inbox-key", contact_identifier: "client-source-24" } },
        body: { name: "Ada Lovelace" },
      },
    },
  ])("$name uses $method $route with inbox/contact identifiers", async ({ module, name, method, route, input, options }) => {
    const handler = (module as unknown as Record<string, unknown>)[name];
    expect(typeof handler).toBe("function");
    if (typeof handler !== "function") return;

    const result = await (handler as ToolHandler)(input);
    const request = mocks[method as keyof typeof mocks];
    expect(request).toHaveBeenCalledWith(route, options);
    expect(mocks.getClientApiClient).toHaveBeenCalledOnce();
    expect(result.content[0]?.type).toBe("text");
    expect(result.structuredContent).toBeDefined();
  });
});
