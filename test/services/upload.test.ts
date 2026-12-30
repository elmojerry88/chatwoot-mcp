import { describe, expect, it } from "vitest";
import { InlineFileSchema, createMultipartForm } from "../../src/schemas/upload.js";

describe("inline upload inputs", () => {
  it("accepts bounded base64 bytes and builds multipart fields without filesystem access", async () => {
    const file = InlineFileSchema.parse({
      filename: "proof.png",
      content_type: "image/png",
      data_base64: "aGVsbG8=",
    });
    const form = createMultipartForm(
      { content: "Screenshot", content_attributes: { items: [{ title: "A" }] } },
      [{ fieldName: "attachments[]", file }]
    );

    expect(form.get("content")).toBe("Screenshot");
    expect(form.get("content_attributes[items][0][title]")).toBe("A");
    const uploaded = form.get("attachments[]");
    expect(uploaded).toBeInstanceOf(Blob);
    expect(await (uploaded as Blob).text()).toBe("hello");
  });

  it("rejects path-like filenames and malformed or oversized encoded files", () => {
    expect(InlineFileSchema.safeParse({ filename: "../secret.txt", data_base64: "aGVsbG8=" }).success).toBe(false);
    expect(InlineFileSchema.safeParse({ filename: "proof.png", data_base64: "not base64!" }).success).toBe(false);
    expect(InlineFileSchema.safeParse({ filename: "proof.png", data_base64: "aA==".repeat(3_000_000) }).success).toBe(false);
  });
});
