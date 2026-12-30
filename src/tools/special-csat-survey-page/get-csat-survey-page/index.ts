import { z } from "zod";
import { ResponseFormat } from "../../../constants.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { getClientApiClient } from "../../../services/chatwoot-client.js";
import { handleApiError } from "../../../services/error-handler.js";

export const GetCsatSurveyPageSchema = z
  .object({
    conversation_uuid: z
      .number()
      .int()
      .describe("The numeric conversation identifier used by the CSAT survey route"),
  })
  .merge(ResponseFormatSchema)
  .strict();
export type GetCsatSurveyPageInput = z.infer<typeof GetCsatSurveyPageSchema>;

export async function getCsatSurveyPage(params: GetCsatSurveyPageInput) {
  try {
    const { data: _data, error, response } = await getClientApiClient().GET(
      "/survey/responses/{conversation_uuid}",
      { params: { path: { conversation_uuid: params.conversation_uuid } } }
    );

    if (error || !response.ok) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = {
      conversation_uuid: params.conversation_uuid,
      status: response.status,
      ...(response.url ? { survey_url: response.url } : {}),
    };
    const text =
      params.response_format === ResponseFormat.JSON
        ? JSON.stringify(output, null, 2)
        : `CSAT survey page request completed for conversation ${params.conversation_uuid} (HTTP ${response.status}).${response.url ? ` Survey URL: ${response.url}` : ""}`;

    return { content: [{ type: "text" as const, text }], structuredContent: output };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
