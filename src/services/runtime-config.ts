import type { ChatwootClientConfig } from "./chatwoot-client.js";
import { initializeClient } from "./chatwoot-client.js";

export type RuntimeEnvironment = Record<string, string | undefined>;

export function getChatwootConfig(env: RuntimeEnvironment = process.env): ChatwootClientConfig {
  const baseUrl = env.CHATWOOT_BASE_URL;
  if (!baseUrl) throw new Error("CHATWOOT_BASE_URL is required.");

  const apiAccessToken = env.CHATWOOT_API_TOKEN;
  const email = env.CHATWOOT_EMAIL;
  if (!apiAccessToken && !email) {
    throw new Error("Either CHATWOOT_API_TOKEN or CHATWOOT_EMAIL must be provided.");
  }

  return {
    baseUrl,
    apiAccessToken,
    platformAppToken: env.CHATWOOT_PLATFORM_APP_TOKEN,
    email,
    password: env.CHATWOOT_PASSWORD,
  };
}

export async function initializeChatwootFromEnv(
  env: RuntimeEnvironment = process.env
): Promise<ChatwootClientConfig> {
  const config = getChatwootConfig(env);
  await initializeClient(config);
  return config;
}
