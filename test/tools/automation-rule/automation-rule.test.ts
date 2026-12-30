import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../../src/constants.js";
import * as addModule from "../../../src/tools/automation-rule/add-new-automation-rule-to-account/index.js";
import * as deleteModule from "../../../src/tools/automation-rule/delete-automation-rule-from-account/index.js";
import * as listModule from "../../../src/tools/automation-rule/get-account-automation-rule/index.js";
import * as getModule from "../../../src/tools/automation-rule/get-details-of-a-single-automation-rule/index.js";
import * as updateModule from "../../../src/tools/automation-rule/update-automation-rule-in-account/index.js";

const mocks = vi.hoisted(() => ({
  getClient: vi.fn(),
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../../src/services/chatwoot-client.js", () => ({ getClient: mocks.getClient }));

type ToolResult = { content: Array<{ type: "text"; text: string }>; structuredContent?: Record<string, unknown> };
type ToolHandler = (input: Record<string, unknown>) => Promise<ToolResult>;

const json = ResponseFormat.JSON;
const success = {
  data: { payload: { id: 9, name: "Tag incoming bug", event_name: "message_created", active: true } },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

describe("automation rule tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.GET.mockResolvedValue(success);
    mocks.POST.mockResolvedValue(success);
    mocks.PATCH.mockResolvedValue(success);
    mocks.DELETE.mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    mocks.getClient.mockReturnValue({
      GET: mocks.GET,
      POST: mocks.POST,
      PATCH: mocks.PATCH,
      DELETE: mocks.DELETE,
    });
  });

  it.each([
    {
      module: listModule,
      name: "getAccountAutomationRule",
      method: "GET",
      route: "/api/v1/accounts/{account_id}/automation_rules",
      input: { account_id: 3, page: 2, response_format: json },
      options: { params: { path: { account_id: 3 }, query: { page: 2 } } },
    },
    {
      module: addModule,
      name: "addNewAutomationRuleToAccount",
      method: "POST",
      route: "/api/v1/accounts/{account_id}/automation_rules",
      input: {
        account_id: 3,
        name: "Tag incoming bug",
        event_name: "message_created",
        actions: [{ action_name: "add_label", action_params: ["support"] }],
        conditions: [{ attribute_key: "content", filter_operator: "contains", values: ["bug"] }],
        response_format: json,
      },
      options: {
        params: { path: { account_id: 3 } },
        body: {
          name: "Tag incoming bug",
          event_name: "message_created",
          actions: [{ action_name: "add_label", action_params: ["support"] }],
          conditions: [{ attribute_key: "content", filter_operator: "contains", values: ["bug"] }],
        },
      },
    },
    {
      module: getModule,
      name: "getDetailsOfASingleAutomationRule",
      method: "GET",
      route: "/api/v1/accounts/{account_id}/automation_rules/{id}",
      input: { account_id: 3, id: 9, response_format: json },
      options: { params: { path: { account_id: 3, id: 9 } } },
    },
    {
      module: updateModule,
      name: "updateAutomationRuleInAccount",
      method: "PATCH",
      route: "/api/v1/accounts/{account_id}/automation_rules/{id}",
      input: { account_id: 3, id: 9, active: false, response_format: json },
      options: { params: { path: { account_id: 3, id: 9 } }, body: { active: false } },
    },
    {
      module: deleteModule,
      name: "deleteAutomationRuleFromAccount",
      method: "DELETE",
      route: "/api/v1/accounts/{account_id}/automation_rules/{id}",
      input: { account_id: 3, id: 9, response_format: json },
      options: { params: { path: { account_id: 3, id: 9 } } },
    },
  ])("$name uses $method $route and its documented parameters", async ({ module, name, method, route, input, options }) => {
    const handler = (module as unknown as Record<string, unknown>)[name];
    expect(typeof handler).toBe("function");
    if (typeof handler !== "function") return;

    const result = await (handler as ToolHandler)(input);
    const request = mocks[method as keyof typeof mocks];
    expect(request).toHaveBeenCalledWith(route, options);
    expect(result.content[0]?.type).toBe("text");
    expect(result.structuredContent).toBeDefined();
  });
});
