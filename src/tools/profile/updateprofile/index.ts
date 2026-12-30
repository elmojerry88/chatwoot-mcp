import { z } from "zod";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { handleApiError } from "../../../services/error-handler.js";
import { getClient } from "../../../services/chatwoot-client.js";
import { formatUserProfile, toSafeUserProfile } from "../profile-output.js";

const ProfileFieldsSchema = z.object({
  name: z.string().optional().describe("The user's name"),
  email: z.string().optional().describe("The user's email address"),
  display_name: z.string().optional().describe("The user's display name"),
  message_signature: z.string().optional().describe("The user's message signature"),
  phone_number: z.string().optional().describe("The user's phone number"),
  current_password: z.string().optional().describe("The current password, required for password changes"),
  password: z.string().optional().describe("The new password"),
  password_confirmation: z.string().optional().describe("Confirmation of the new password"),
  ui_settings: z.record(z.string(), z.never()).optional().describe("User interface settings object"),
});

export const UpdateProfileSchema = z
  .object({ profile: ProfileFieldsSchema.strict() })
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

export async function updateProfile(params: UpdateProfileInput) {
  try {
    const profile = {
      ...(params.profile.name === undefined ? {} : { name: params.profile.name }),
      ...(params.profile.email === undefined ? {} : { email: params.profile.email }),
      ...(params.profile.display_name === undefined
        ? {}
        : { display_name: params.profile.display_name }),
      ...(params.profile.message_signature === undefined
        ? {}
        : { message_signature: params.profile.message_signature }),
      ...(params.profile.phone_number === undefined
        ? {}
        : { phone_number: params.profile.phone_number }),
      ...(params.profile.current_password === undefined
        ? {}
        : { current_password: params.profile.current_password }),
      ...(params.profile.password === undefined ? {} : { password: params.profile.password }),
      ...(params.profile.password_confirmation === undefined
        ? {}
        : { password_confirmation: params.profile.password_confirmation }),
      ...(params.profile.ui_settings === undefined
        ? {}
        : { ui_settings: params.profile.ui_settings }),
    };

    const { data, error, response } = await getClient().PUT("/api/v1/profile", {
      body: { profile },
    });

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
