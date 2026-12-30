import { afterEach, describe, expect, it, vi } from "vitest";
import { initializeClient } from "../../src/services/chatwoot-client.js";
import { createContact } from "../../src/tools/contacts/operations.js";
import { createMessage } from "../../src/tools/messages.js";
import { updateAccount } from "../../src/tools/account/update-account/index.js";

describe("synthetic multipart and form-urlencoded HTTP transport", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("preserves multipart boundaries and urlencoded content type through auth middleware", async () => {
    const requests: Request[] = [];
    vi.stubGlobal("fetch", vi.fn(async (request: Request) => {
      requests.push(request);
      return Response.json({ id: 1, content: "Synthetic message", message_type: "outgoing", private: false });
    }));
    await initializeClient({
      baseUrl: "https://chatwoot.example.test",
      apiAccessToken: "synthetic-application-token",
    });

    await createContact({
      account_id: 2,
      inbox_id: 3,
      name: "Synthetic contact",
      avatar: { filename: "contact.png", content_type: "image/png", data_base64: "aGVsbG8=" },
      response_format: "json",
    });
    await updateAccount({
      account_id: 2,
      name: "Synthetic account",
      body_format: "form_urlencoded",
      response_format: "json",
    });
    await createMessage({
      account_id: 2,
      conversation_id: 4,
      content: "Synthetic attachment",
      attachments: [{ filename: "message.txt", content_type: "text/plain", data_base64: "aGVsbG8=" }],
      response_format: "json",
    });

    expect(requests[0]?.headers.get("content-type")).toMatch(/^multipart\/form-data; boundary=/i);
    expect((await requests[0]?.clone().formData())?.get("avatar")).toBeInstanceOf(Blob);
    expect(requests[1]?.headers.get("content-type")).toBe("application/x-www-form-urlencoded");
    expect(await requests[1]?.clone().text()).toBe("name=Synthetic+account");
    expect(requests[2]?.headers.get("content-type")).toMatch(/^multipart\/form-data; boundary=/i);
    expect((await requests[2]?.clone().formData())?.get("attachments[]")).toBeInstanceOf(Blob);
  });
});
