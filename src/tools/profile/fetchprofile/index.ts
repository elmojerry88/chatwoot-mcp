import { z } from "zod";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { formatUserProfile, toSafeUserProfile } from "../profile-output.js";

export const FetchProfileSchema = z.object({}).merge(ResponseFormatSchema).strict();
export type FetchProfileInput = z.infer<typeof FetchProfileSchema>;

export async function fetchProfile(params: FetchProfileInput) {
  try {
    const { data, error, response } = await getClient().GET("/api/v1/profile");

    if (error || !data) {
      return {
        content: [{ type: "text" as const, text: handleApiError({ response, error }) }],
      };
    }

    const output = toSafeUserProfile(data);
    return {
      content: [
        {
          type: "text" as const,
          text: formatUserProfile(output, params.response_format),
        },
      ],
      structuredContent: output,
    };
  } catch (error) {
    return { content: [{ type: "text" as const, text: handleApiError(error) }] };
  }
}
