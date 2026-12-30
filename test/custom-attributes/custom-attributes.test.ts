import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../src/constants.js";

const http = vi.hoisted(() => ({
  GET: vi.fn(),
  POST: vi.fn(),
  PATCH: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../src/services/chatwoot-client.js", () => ({
  getClient: () => http,
}));

import * as listModule from "../../src/tools/custom-attributes/get-account-custom-attribute/index.js";
import * as createModule from "../../src/tools/custom-attributes/add-new-custom-attribute-to-account/index.js";
import * as showModule from "../../src/tools/custom-attributes/get-details-of-a-single-custom-attribute/index.js";
import * as updateModule from "../../src/tools/custom-attributes/update-custom-attribute-in-account/index.js";
import * as deleteModule from "../../src/tools/custom-attributes/delete-custom-attribute-from-account/index.js";

type ToolResult = {
  content: Array<{ text?: string }>;
  structuredContent?: unknown;
};
type ToolFunction = (input: Record<string, unknown>) => Promise<ToolResult>;
type InputSchema = { safeParse(value: unknown): { success: boolean } };

const ListCustomAttributesSchema = listModule.ListCustomAttributesSchema as InputSchema;
const listCustomAttributes = listModule.listCustomAttributes as ToolFunction;
const CreateCustomAttributeSchema = createModule.CreateCustomAttributeSchema as InputSchema;
const createCustomAttribute = createModule.createCustomAttribute as ToolFunction;
const GetCustomAttributeSchema = showModule.GetCustomAttributeSchema as InputSchema;
const getCustomAttribute = showModule.getCustomAttribute as ToolFunction;
const UpdateCustomAttributeSchema = updateModule.UpdateCustomAttributeSchema as InputSchema;
const updateCustomAttribute = updateModule.updateCustomAttribute as ToolFunction;
const DeleteCustomAttributeSchema = deleteModule.DeleteCustomAttributeSchema as InputSchema;
const deleteCustomAttribute = deleteModule.deleteCustomAttribute as ToolFunction;

const ok = (data: unknown = { id: 12, attribute_key: "support_tier" }) => ({
  data,
  error: undefined,
  response: new Response(null, { status: 200 }),
});

beforeEach(() => {
  vi.clearAllMocks();
  http.GET.mockResolvedValue(ok([{ id: 12, attribute_key: "support_tier" }]));
  http.POST.mockResolvedValue(ok({ id: 12, attribute_key: "support_tier" }));
  http.PATCH.mockResolvedValue(ok({ id: 12, attribute_key: "support_tier" }));
  http.DELETE.mockResolvedValue(ok(undefined));
});

describe("custom attribute tools", () => {
  it("validates IDs, the required model filter, and payload types", () => {
    expect(typeof ListCustomAttributesSchema?.safeParse).toBe("function");
    expect(typeof CreateCustomAttributeSchema?.safeParse).toBe("function");
    expect(typeof GetCustomAttributeSchema?.safeParse).toBe("function");
    expect(typeof UpdateCustomAttributeSchema?.safeParse).toBe("function");
    expect(typeof DeleteCustomAttributeSchema?.safeParse).toBe("function");

    expect(ListCustomAttributesSchema.safeParse({ account_id: 4, attribute_model: "0" }).success).toBe(true);
    expect(ListCustomAttributesSchema.safeParse({ account_id: 4 }).success).toBe(false);
    expect(ListCustomAttributesSchema.safeParse({ account_id: 4, attribute_model: "2" }).success).toBe(false);
    expect(
      CreateCustomAttributeSchema.safeParse({
        account_id: 4,
        attribute_display_name: "Support tier",
        attribute_display_type: 6,
        attribute_model: 1,
        attribute_values: ["gold", "silver"],
      }).success
    ).toBe(true);
    expect(GetCustomAttributeSchema.safeParse({ account_id: 4, id: 12 }).success).toBe(true);
    expect(GetCustomAttributeSchema.safeParse({ account_id: 4, id: 0 }).success).toBe(false);
  });

  it("lists attributes with the exact required query model", async () => {
    expect(typeof listCustomAttributes).toBe("function");
    const result = await listCustomAttributes({
      account_id: 4,
      attribute_model: "1",
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions",
      {
        params: { path: { account_id: 4 }, query: { attribute_model: "1" } },
      }
    );
    expect(result.structuredContent).toEqual({
      data: [{ id: 12, attribute_key: "support_tier" }],
    });
  });

  it("creates an attribute with the documented payload fields", async () => {
    expect(typeof createCustomAttribute).toBe("function");
    await createCustomAttribute({
      account_id: 4,
      attribute_display_name: "Support tier",
      attribute_display_type: 6,
      attribute_description: "Tier used by customer support",
      attribute_key: "support_tier",
      attribute_values: ["gold", "silver"],
      attribute_model: 1,
      regex_pattern: "^[a-z]+$",
      regex_cue: "Use lowercase letters",
      response_format: ResponseFormat.JSON,
    });

    expect(http.POST).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions",
      {
        params: { path: { account_id: 4 } },
        body: {
          attribute_display_name: "Support tier",
          attribute_display_type: 6,
          attribute_description: "Tier used by customer support",
          attribute_key: "support_tier",
          attribute_values: ["gold", "silver"],
          attribute_model: 1,
          regex_pattern: "^[a-z]+$",
          regex_cue: "Use lowercase letters",
        },
      }
    );
  });

  it("gets a single attribute using both path IDs", async () => {
    expect(typeof getCustomAttribute).toBe("function");
    await getCustomAttribute({
      account_id: 4,
      id: 12,
      response_format: ResponseFormat.JSON,
    });

    expect(http.GET).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}",
      { params: { path: { account_id: 4, id: 12 } } }
    );
  });

  it("updates a single attribute with the documented payload", async () => {
    expect(typeof updateCustomAttribute).toBe("function");
    await updateCustomAttribute({
      account_id: 4,
      id: 12,
      attribute_display_name: "Customer tier",
      attribute_display_type: 1,
      attribute_model: 0,
      response_format: ResponseFormat.JSON,
    });

    expect(http.PATCH).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}",
      {
        params: { path: { account_id: 4, id: 12 } },
        body: {
          attribute_display_name: "Customer tier",
          attribute_display_type: 1,
          attribute_model: 0,
        },
      }
    );
  });

  it("deletes an attribute without sending a request body", async () => {
    expect(typeof deleteCustomAttribute).toBe("function");
    const result = await deleteCustomAttribute({
      account_id: 4,
      id: 12,
      response_format: ResponseFormat.JSON,
    });

    expect(http.DELETE).toHaveBeenCalledWith(
      "/api/v1/accounts/{account_id}/custom_attribute_definitions/{id}",
      { params: { path: { account_id: 4, id: 12 } } }
    );
    expect(result.structuredContent).toEqual({ success: true });
  });

  it("returns a permission error instead of a success payload", async () => {
    expect(typeof createCustomAttribute).toBe("function");
    http.POST.mockResolvedValueOnce({
      data: undefined,
      error: { message: "forbidden" },
      response: new Response(null, { status: 403 }),
    });

    const result = await createCustomAttribute({
      account_id: 4,
      attribute_display_name: "Support tier",
      response_format: ResponseFormat.JSON,
    });
    expect(result.content[0]?.text).toContain("Permission denied");
    expect(result.structuredContent).toBeUndefined();
  });
});
