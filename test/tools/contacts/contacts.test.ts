import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResponseFormat } from "../../../src/constants.js";

const mocks = vi.hoisted(() => ({
  getClient: vi.fn(),
  GET: vi.fn(),
  POST: vi.fn(),
  PUT: vi.fn(),
  DELETE: vi.fn(),
}));

vi.mock("../../../src/services/chatwoot-client.js", () => ({
  getClient: mocks.getClient,
}));

import {
  CreateContactSchema,
  UpdateContactSchema,
  createContact,
  createContactExport,
  createContactInbox,
  deleteContact,
  downloadDataExport,
  exportContacts,
  filterContacts,
  getContactDetails,
  getContactableInboxes,
  getDataExport,
  listContactConversations,
  listContacts,
  listDataExports,
  mergeContacts,
  previewConversationExport,
  rerunDataExport,
  retryDataExport,
  searchContacts,
  updateContact,
  type CreateContactInput,
  type CreateContactExportInput,
  type CreateContactInboxInput,
  type DeleteContactInput,
  type DownloadDataExportInput,
  type ExportContactsInput,
  type FilterContactsInput,
  type GetContactDetailsInput,
  type GetContactableInboxesInput,
  type GetDataExportInput,
  type ListContactConversationsInput,
  type ListContactsInput,
  type ListDataExportsInput,
  type MergeContactsInput,
  type PreviewConversationExportInput,
  type RerunDataExportInput,
  type RetryDataExportInput,
  type SearchContactsInput,
  type UpdateContactInput,
} from "../../../src/tools/contacts/index.js";

const success = {
  data: { payload: [{ id: 17 }], has_more: false },
  error: undefined,
  response: new Response(null, { status: 200 }),
};

function params<T extends { response_format: ResponseFormat }>(value: Omit<T, "response_format">) {
  return { ...value, response_format: ResponseFormat.JSON } as T;
}

describe("contacts tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.GET.mockResolvedValue(success);
    mocks.POST.mockResolvedValue(success);
    mocks.PUT.mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 204 }),
    });
    mocks.DELETE.mockResolvedValue({
      data: undefined,
      error: undefined,
      response: new Response(null, { status: 200 }),
    });
    mocks.getClient.mockReturnValue({
      GET: mocks.GET,
      POST: mocks.POST,
      PUT: mocks.PUT,
      DELETE: mocks.DELETE,
    });
  });

  it("validates documented create-contact fields and rejects unknown inputs", () => {
    expect(CreateContactSchema.parse({ account_id: 2, inbox_id: 5 }).inbox_id).toBe(5);
    expect(() => CreateContactSchema.parse({ account_id: 2, inbox_id: 5, random: true })).toThrow();
  });

  it("sends contact avatar bytes as multipart and rejects a local path input", async () => {
    const avatar = { filename: "contact.png", content_type: "image/png", data_base64: "aGVsbG8=" };
    const params = CreateContactSchema.parse({ account_id: 2, inbox_id: 5, name: "Ada", avatar });

    await createContact(params);

    const request = mocks.POST.mock.calls[0]?.[1] as { body: FormData };
    expect(request.body).toBeInstanceOf(FormData);
    expect(request.body.get("inbox_id")).toBe("5");
    expect(await (request.body.get("avatar") as Blob).text()).toBe("hello");
    expect(() => CreateContactSchema.parse({ account_id: 2, inbox_id: 5, avatar_path: "/etc/passwd" })).toThrow();
  });

  it("sends updated contact avatar bytes as multipart", async () => {
    const params = UpdateContactSchema.parse({
      account_id: 2,
      id: 17,
      avatar: { filename: "updated.png", content_type: "image/png", data_base64: "aGVsbG8=" },
    });

    await updateContact(params);

    const request = mocks.PUT.mock.calls[0]?.[1] as { body: FormData };
    expect(request.body).toBeInstanceOf(FormData);
    expect(await (request.body.get("avatar") as Blob).text()).toBe("hello");
  });

  it("uses each documented V1 method and route with synthetic API responses", async () => {
    await listContacts(params<ListContactsInput>({ account_id: 2, page: 1 }));
    await createContact(params<CreateContactInput>({ account_id: 2, inbox_id: 5, name: "Ada" }));
    await getContactDetails(params<GetContactDetailsInput>({ account_id: 2, id: 17 }));
    await updateContact(params<UpdateContactInput>({ account_id: 2, id: 17, name: "Ada Lovelace" }));
    await deleteContact(params<DeleteContactInput>({ account_id: 2, id: 17 }));
    await listContactConversations(params<ListContactConversationsInput>({ account_id: 2, id: 17 }));
    await searchContacts(params<SearchContactsInput>({ account_id: 2, q: "Ada", page: 1 }));
    await exportContacts(params<ExportContactsInput>({ account_id: 2 }));
    await filterContacts(params<FilterContactsInput>({
      account_id: 2,
      payload: [{ attribute_key: "name", filter_operator: "contains", values: ["Ada"] }],
    }));
    await createContactInbox(params<CreateContactInboxInput>({ account_id: 2, id: 17, inbox_id: 5 }));
    await getContactableInboxes(params<GetContactableInboxesInput>({ account_id: 2, id: 17 }));
    await createContactExport(params<CreateContactExportInput>({
      account_id: 2,
      options: { data_type: "contacts" },
    }));
    await listDataExports(params<ListDataExportsInput>({ account_id: 2, status: "active" }));
    await previewConversationExport(params<PreviewConversationExportInput>({
      account_id: 2,
      data_type: "conversations",
      columns: ["conversation_display_id"],
    }));
    await getDataExport(params<GetDataExportInput>({ account_id: 2, id: 9 }));
    await retryDataExport(params<RetryDataExportInput>({ account_id: 2, id: 9 }));
    await rerunDataExport(params<RerunDataExportInput>({ account_id: 2, id: 9 }));
    await downloadDataExport(params<DownloadDataExportInput>({ account_id: 2, id: 9 }));
    await mergeContacts(params<MergeContactsInput>({
      account_id: 2,
      base_contact_id: 17,
      mergee_contact_id: 18,
    }));

    expect(mocks.GET.mock.calls.map(([route]) => route)).toEqual([
      "/api/v1/accounts/{account_id}/contacts",
      "/api/v1/accounts/{account_id}/contacts/{id}",
      "/api/v1/accounts/{account_id}/contacts/{id}/conversations",
      "/api/v1/accounts/{account_id}/contacts/search",
      "/api/v1/accounts/{account_id}/contacts/{id}/contactable_inboxes",
      "/api/v1/accounts/{account_id}/data_exports",
      "/api/v1/accounts/{account_id}/data_exports/{id}",
      "/api/v1/accounts/{account_id}/data_exports/{id}/download",
    ]);
    expect(mocks.POST.mock.calls.map(([route]) => route)).toEqual([
      "/api/v1/accounts/{account_id}/contacts",
      "/api/v1/accounts/{account_id}/contacts/export",
      "/api/v1/accounts/{account_id}/contacts/filter",
      "/api/v1/accounts/{account_id}/contacts/{id}/contact_inboxes",
      "/api/v1/accounts/{account_id}/data_exports",
      "/api/v1/accounts/{account_id}/data_exports/preview",
      "/api/v1/accounts/{account_id}/data_exports/{id}/retry",
      "/api/v1/accounts/{account_id}/data_exports/{id}/rerun",
      "/api/v1/accounts/{account_id}/actions/contact_merge",
    ]);
    expect(mocks.PUT.mock.calls[0]?.[0]).toBe("/api/v1/accounts/{account_id}/contacts/{id}");
    expect(mocks.DELETE.mock.calls[0]?.[0]).toBe("/api/v1/accounts/{account_id}/contacts/{id}");
  });

  it("returns a successful structured response for the documented 204 update", async () => {
    const result = await updateContact(params<UpdateContactInput>({ account_id: 2, id: 17, name: "Ada" }));
    expect(result.structuredContent).toEqual({ success: true });
  });
});
