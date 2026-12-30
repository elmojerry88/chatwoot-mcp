import { z } from "zod";
import type { paths } from "../../../chatwoot-types.js";
import { ResponseFormatSchema } from "../../../schemas/common.js";
import { createMultipartForm, InlineFileSchema } from "../../../schemas/upload.js";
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
  avatar: InlineFileSchema.optional().describe("Avatar bytes supplied inline as base64; local paths are not read"),
  ui_settings: z.record(z.string(), z.never()).optional().describe("User interface settings object"),
});

export const UpdateProfileSchema = z
  .object({ profile: ProfileFieldsSchema.strict() })
  .merge(ResponseFormatSchema)
  .strict();
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;

export async function updateProfile(params: UpdateProfileInput) {
  try {
    const { avatar, ...profileFields } = params.profile;
    const profile = {
      ...(profileFields.name === undefined ? {} : { name: profileFields.name }),
      ...(profileFields.email === undefined ? {} : { email: profileFields.email }),
      ...(profileFields.display_name === undefined ? {} : { display_name: profileFields.display_name }),
      ...(profileFields.message_signature === undefined ? {} : { message_signature: profileFields.message_signature }),
      ...(profileFields.phone_number === undefined ? {} : { phone_number: profileFields.phone_number }),
      ...(profileFields.current_password === undefined ? {} : { current_password: profileFields.current_password }),
      ...(profileFields.password === undefined ? {} : { password: profileFields.password }),
      ...(profileFields.password_confirmation === undefined ? {} : { password_confirmation: profileFields.password_confirmation }),
      ...(profileFields.ui_settings === undefined ? {} : { ui_settings: profileFields.ui_settings }),
    };
    const body = avatar
      ? createMultipartForm({ profile }, [{ fieldName: "profile[avatar]", file: avatar }])
      : { profile };

    const { data, error, response } = await getClient().PUT("/api/v1/profile", {
      body: body as unknown as paths["/api/v1/profile"]["put"]["requestBody"]["content"]["application/json"],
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
