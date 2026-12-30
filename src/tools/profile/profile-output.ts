import type { components } from "../../chatwoot-types.js";

type UserProfile = components["schemas"]["user"];
export type SafeUserProfile = Omit<UserProfile, "access_token" | "pubsub_token" | "hmac_identifier">;

export function toSafeUserProfile(user: UserProfile): SafeUserProfile {
  const {
    access_token: _accessToken,
    pubsub_token: _pubsubToken,
    hmac_identifier: _hmacIdentifier,
    ...profile
  } = user;
  return profile;
}

export function formatUserProfile(profile: SafeUserProfile, format: "json" | "markdown") {
  if (format === "json") return JSON.stringify(profile, null, 2);

  const displayName = profile.display_name || profile.available_name || profile.name || "User";
  return [
    `# ${displayName}`,
    "",
    `- **Email**: ${profile.email ?? "Not set"}`,
    `- **Role**: ${profile.role ?? "Not specified"}`,
    `- **Avatar**: ${profile.avatar_url ?? "Not set"}`,
    `- **Message signature**: ${profile.message_signature ?? "Not set"}`,
  ].join("\n");
}
