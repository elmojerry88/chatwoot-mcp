import { z } from "zod";

export const MAX_INLINE_FILE_BYTES = 10 * 1024 * 1024;
const MAX_BASE64_LENGTH = Math.ceil(MAX_INLINE_FILE_BYTES / 3) * 4;

export const InlineFileSchema = z.object({
  filename: z.string()
    .min(1)
    .max(255)
    .refine((name) => !/[\\/\u0000-\u001f\u007f]/.test(name) && name !== "." && name !== "..", {
      message: "filename must be a name only, without path separators or control characters",
    })
    .describe("Filename sent to Chatwoot; this is not a local filesystem path"),
  content_type: z.string()
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9!#$&^_.+-]*\/[a-zA-Z0-9][a-zA-Z0-9!#$&^_.+-]*$/)
    .default("application/octet-stream"),
  data_base64: z.string()
    .min(4)
    .max(MAX_BASE64_LENGTH)
    .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/)
    .refine((encoded) => Buffer.byteLength(encoded, "base64") <= MAX_INLINE_FILE_BYTES, {
      message: `file must be at most ${MAX_INLINE_FILE_BYTES} bytes`,
    })
    .describe("Base64-encoded file bytes; local file paths are not accepted"),
}).strict();

export type InlineFileInput = z.infer<typeof InlineFileSchema>;

function appendValue(form: FormData, key: string, value: unknown): void {
  if (value === undefined) return;
  if (value === null) {
    form.append(key, "");
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      const itemKey = item !== null && typeof item === "object" ? `${key}[${index}]` : `${key}[]`;
      appendValue(form, itemKey, item);
    });
    return;
  }
  if (typeof value === "object") {
    for (const [childKey, childValue] of Object.entries(value)) {
      appendValue(form, `${key}[${childKey}]`, childValue);
    }
    return;
  }
  form.append(key, String(value));
}

function appendFile(form: FormData, fieldName: string, file: InlineFileInput): void {
  const bytes = Buffer.from(file.data_base64, "base64");
  form.append(fieldName, new Blob([Uint8Array.from(bytes)], { type: file.content_type }), file.filename);
}

/** Builds multipart input exclusively from caller-supplied inline bytes. */
export function createMultipartForm(
  fields: Record<string, unknown>,
  files: Array<{ fieldName: string; file: InlineFileInput }> = []
): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) appendValue(form, key, value);
  for (const { fieldName, file } of files) appendFile(form, fieldName, file);
  return form;
}

export function inlineFileByteLength(file: InlineFileInput): number {
  return Buffer.byteLength(file.data_base64, "base64");
}
