import type { components } from "../../chatwoot-types.js";
import { handleApiError } from "../../services/error-handler.js";

type AgentBot = components["schemas"]["agent_bot"];

export function redactAgentBot<T extends AgentBot>(agentBot: T): Omit<T, "access_token"> {
  const { access_token: _accessToken, ...safeAgentBot } = agentBot;
  return safeAgentBot;
}

export function handlePlatformAgentBotApiError(
  error: unknown,
  response?: { status?: number }
): string {
  if (response?.status === 401) {
    return "Error: Platform API authentication failed. Check the CHATWOOT_PLATFORM_APP_TOKEN configuration.";
  }
  return response ? handleApiError({ response, error }) : handleApiError(error);
}
