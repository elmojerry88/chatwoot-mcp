/**
 * Chatwoot message management tools
 */

import { z } from "zod";
import type { paths } from "../chatwoot-types.js";
import { getClient } from "../services/chatwoot-client.js";
import { handleApiError } from "../services/error-handler.js";
import { ResponseFormat } from "../constants.js";
import { AccountIdSchema, ResponseFormatSchema } from "../schemas/common.js";
import { InlineFileSchema, inlineFileByteLength, createMultipartForm, MAX_INLINE_FILE_BYTES } from "../schemas/upload.js";

/**
 * Schema for listing messages in a conversation
 */
export const ListMessagesSchema = AccountIdSchema.extend({
  conversation_id: z
    .number()
    .int()
    .positive()
    .describe("The ID of the conversation"),
  after: z.number().int().optional().describe("Fetch messages after this message ID; Chatwoot returns up to 100"),
  before: z.number().int().optional().describe("Fetch messages before this message ID; Chatwoot returns up to 20"),
})
  .merge(ResponseFormatSchema)
  .strict();

export type ListMessagesInput = z.infer<typeof ListMessagesSchema>;

/**
 * List all messages in a conversation
 */
export async function listMessages(params: ListMessagesInput) {
  try {
    const client = getClient();

    const { data, error, response } = await client.GET(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages",
      {
        params: {
          path: {
            account_id: params.account_id,
            conversation_id: params.conversation_id,
          },
          query: {
            after: params.after,
            before: params.before,
          },
        },
      }
    );

    if (error || !data) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ response, error }),
          },
        ],
      };
    }

    const messages = (data as any).payload || (data as any) || [];

    if (messages.length === 0) {
      return {
        content: [
          {
            type: "text" as const,
            text: `No messages found in conversation #${params.conversation_id}`,
          },
        ],
      };
    }

    const output = {
      conversation_id: params.conversation_id,
      messages: messages.map((msg: any) => ({
        id: msg.id,
        content: msg.content,
        message_type: msg.message_type,
        created_at: msg.created_at,
        content_type: msg.content_type,
        content_attributes: msg.content_attributes || {},
        source_id: msg.source_id,
        echo_id: msg.echo_id,
        sender_id: msg.sender_id,
        sender_type: msg.sender_type,
        sender: msg.sender
          ? {
              id: msg.sender.id,
              name: msg.sender.name,
              type: msg.sender.type,
            }
          : null,
        attachments: msg.attachments || [],
        private: msg.private,
      })),
    };

    let textContent: string;
    if (params.response_format === ResponseFormat.MARKDOWN) {
      const lines = [
        `# Messages in Conversation #${params.conversation_id}`,
        "",
        `Total messages: ${messages.length}`,
        "",
      ];

      for (const msg of output.messages) {
        const timestamp = new Date(msg.created_at * 1000).toLocaleString();
        const senderName = msg.sender ? msg.sender.name : "Unknown";
        const senderType = msg.sender ? msg.sender.type : "";

        lines.push(`## Message #${msg.id}`);
        lines.push(`**From**: ${senderName} (${senderType})`);
        lines.push(`**Time**: ${timestamp}`);
        lines.push(`**Type**: ${msg.message_type}${msg.private ? " (Private)" : ""}`);
        lines.push("");
        lines.push(`> ${msg.content || "(no content)"}`);
        lines.push("");

        if (msg.attachments.length > 0) {
          lines.push(`**Attachments**: ${msg.attachments.length} file(s)`);
          lines.push("");
        }
      }

      textContent = lines.join("\n");
    } else {
      textContent = JSON.stringify(output, null, 2);
    }

    return {
      content: [{ type: "text" as const, text: textContent }],
      structuredContent: output,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: handleApiError(error),
        },
      ],
    };
  }
}

/**
 * Schema for creating a message
 */
export const CreateMessageSchema = AccountIdSchema.extend({
  conversation_id: z
    .number()
    .int()
    .positive()
    .describe("The ID of the conversation"),
  content: z.string().min(1).describe("The message content"),
  message_type: z
    .enum(["outgoing", "incoming"])
    .default("outgoing")
    .describe("The type of message"),
  private: z
    .boolean()
    .default(false)
    .describe("Whether the message is private (internal note)"),
  content_type: z.enum(["text", "input_email", "cards", "input_select", "form", "article"]).optional(),
  content_attributes: z.record(z.string(), z.unknown()).optional(),
  source_id: z.string().optional(),
  sender_type: z.literal("AgentBot").optional(),
  sender_id: z.number().int().optional(),
  echo_id: z.string().optional(),
  campaign_id: z.number().int().optional(),
  template_params: z.object({
    name: z.string(),
    category: z.enum(["UTILITY", "MARKETING", "SHIPPING_UPDATE", "TICKET_UPDATE", "ISSUE_RESOLUTION"]),
    language: z.string(),
    content_mode: z.enum(["raw_template", "rendered"]).optional(),
    processed_params: z.object({
      body: z.record(z.string(), z.string()).optional(),
      header: z.object({
        media_url: z.string().url().optional(),
        media_type: z.enum(["image", "video", "document"]).optional(),
      }).strict().optional(),
      buttons: z.array(z.object({
        type: z.enum(["url", "copy_code"]).optional(),
        parameter: z.string().optional(),
      }).strict()).optional(),
    }).strict(),
  }).strict().optional(),
  attachments: z.array(InlineFileSchema).max(10).optional()
    .describe("Optional multipart attachments as inline base64 bytes; local paths are not read"),
})
  .merge(ResponseFormatSchema)
  .strict()
  .superRefine((value, context) => {
    const totalBytes = (value.attachments ?? []).reduce((sum, file) => sum + inlineFileByteLength(file), 0);
    if (totalBytes > MAX_INLINE_FILE_BYTES) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: `attachments must total at most ${MAX_INLINE_FILE_BYTES} bytes`, path: ["attachments"] });
    }
    if (value.attachments?.length && (
      value.source_id !== undefined ||
      value.sender_type !== undefined ||
      value.sender_id !== undefined ||
      value.echo_id !== undefined ||
      value.campaign_id !== undefined ||
      value.template_params !== undefined
    )) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "The documented multipart message contract does not include these JSON-only fields",
        path: ["attachments"],
      });
    }
    if (value.sender_type && value.sender_id === undefined) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: "sender_id is required when sender_type is AgentBot", path: ["sender_id"] });
    }
  });

export type CreateMessageInput = z.infer<typeof CreateMessageSchema>;

/**
 * Create a new message in a conversation
 */
export async function createMessage(params: CreateMessageInput) {
  try {
    const client = getClient();

    const {
      account_id: _accountId,
      conversation_id: _conversationId,
      attachments,
      response_format: _responseFormat,
      ...messageBody
    } = params;
    const body = attachments?.length
      ? createMultipartForm(messageBody, attachments.map((file) => ({ fieldName: "attachments[]", file })))
      : messageBody;

    const { data, error, response } = await client.POST(
      "/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages",
      {
        params: {
          path: {
            account_id: params.account_id,
            conversation_id: params.conversation_id,
          },
        },
        body: body as unknown as paths["/api/v1/accounts/{account_id}/conversations/{conversation_id}/messages"]["post"]["requestBody"]["content"]["application/json"],
      }
    );

    if (error || !data) {
      return {
        content: [
          {
            type: "text" as const,
            text: handleApiError({ response, error }),
          },
        ],
      };
    }

    const message = data as any;

    const output = {
      id: message.id,
      content: message.content,
      message_type: message.message_type,
      created_at: message.created_at,
      conversation_id: params.conversation_id,
      private: message.private,
      content_type: message.content_type,
      content_attributes: message.content_attributes || {},
      source_id: message.source_id,
      echo_id: message.echo_id,
    };

    const textContent = `Message #${output.id} created successfully in conversation #${params.conversation_id}`;

    return {
      content: [{ type: "text" as const, text: textContent }],
      structuredContent: output,
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text" as const,
          text: handleApiError(error),
        },
      ],
    };
  }
}
