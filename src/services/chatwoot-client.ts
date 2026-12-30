/**
 * Chatwoot API Client
 *
 * Supports both JWT (email/password) and API token authentication.
 * JWT tokens are cached to avoid re-authentication on every request.
 */

import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "../chatwoot-types.js";
import {
  loginToChatwoot,
  areTokensValid,
  type ChatwootAuthTokens,
  type ChatwootLoginCredentials,
} from "./chatwoot-auth.js";
import { loadTokens, saveTokens } from "./token-cache.js";
import { registerSensitiveValue } from "./output-safety.js";

export interface ChatwootClientConfig {
  /** Base URL of your Chatwoot instance */
  baseUrl: string;

  /** Optional Platform App token, kept separate from account user credentials. */
  platformAppToken?: string;

  /** Method 1: API Access Token (recommended if available) */
  apiAccessToken?: string;

  /** Method 2: JWT Authentication (fallback) */
  email?: string;
  password?: string;
}

const normalizeHttpErrors: Middleware = {
  async onResponse({ response }) {
    if (response.ok || response.status === 304) return;

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    headers.set("content-type", "application/json");
    return new Response(JSON.stringify({ message: "Chatwoot request failed." }), {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};

/**
 * Creates a configured Chatwoot API client.
 * Tries API token first, falls back to JWT authentication.
 */
export async function createChatwootClient(config: ChatwootClientConfig) {
  registerSensitiveValue(config.apiAccessToken);
  registerSensitiveValue(config.platformAppToken);
  registerSensitiveValue(config.password);
  const client = createClient<paths>({
    baseUrl: config.baseUrl,
  });
  client.use(normalizeHttpErrors);

  // Method 1: API Access Token (simple, no expiration handling needed)
  if (config.apiAccessToken) {
    console.error("Using API access token authentication");

    const authMiddleware: Middleware = {
      async onRequest({ request }) {
        request.headers.set("api_access_token", config.apiAccessToken!);
        return request;
      },
    };

    client.use(authMiddleware);
    return client;
  }

  // Method 2: JWT Authentication (requires email/password)
  if (!config.email) {
    throw new Error(
      "Either apiAccessToken or email must be provided for authentication"
    );
  }

  let tokens: ChatwootAuthTokens | null = null;

  // Try to load tokens from cache first
  tokens = await loadTokens(config.baseUrl, config.email);

  // If no valid cached tokens, login with password
  if (!tokens) {
    if (!config.password) {
      throw new Error(
        "No cached JWT tokens found and no password provided. " +
        "Please provide CHATWOOT_PASSWORD for initial login, or use CHATWOOT_API_TOKEN instead."
      );
    }

    console.error("No cached JWT tokens, logging in...");
    tokens = await loginToChatwoot(config.baseUrl, {
      email: config.email,
      password: config.password,
    });

    await saveTokens(config.baseUrl, config.email, tokens);
    console.error(
      "JWT tokens cached successfully. " +
      "Consider using CHATWOOT_API_TOKEN to avoid token expiration issues."
    );
  }

  registerSensitiveValue(tokens.accessToken);
  registerSensitiveValue(tokens.client);

  // Add JWT authentication middleware
  const authMiddleware: Middleware = {
    async onRequest({ request }) {
      // Check if tokens are still valid
      if (!areTokensValid(tokens!)) {
        if (!config.password) {
          throw new Error(
            "JWT tokens expired and no password provided for re-authentication. " +
            "Please use CHATWOOT_API_TOKEN instead, or provide CHATWOOT_PASSWORD."
          );
        }

        console.error("JWT tokens expired, re-authenticating...");
        tokens = await loginToChatwoot(config.baseUrl, {
          email: config.email!,
          password: config.password,
        });
        registerSensitiveValue(tokens.accessToken);
        registerSensitiveValue(tokens.client);

        await saveTokens(config.baseUrl, config.email!, tokens);
      }

      // Add JWT headers
      request.headers.set("uid", tokens!.uid);
      request.headers.set("client", tokens!.client);
      request.headers.set("access-token", tokens!.accessToken);
      request.headers.set("expiry", tokens!.expiry);
      request.headers.set("token-type", "Bearer");
      return request;
    },
  };

  client.use(authMiddleware);
  return client;
}

/**
 * Global client instance
 */
let clientInstance: ReturnType<typeof createClient<paths>> | null = null;
let clientApiInstance: ReturnType<typeof createClient<paths>> | null = null;
let platformApiInstance: ReturnType<typeof createClient<paths>> | null = null;

export async function initializeClient(config: ChatwootClientConfig) {
  clientInstance = await createChatwootClient(config);
  // Client API routes with no OpenAPI security requirement must not inherit the
  // account user's API token or JWT headers from the application client.
  clientApiInstance = createClient<paths>({ baseUrl: config.baseUrl });
  clientApiInstance.use(normalizeHttpErrors);

  platformApiInstance = null;
  if (config.platformAppToken) {
    const platformClient = createClient<paths>({ baseUrl: config.baseUrl });
    const platformAuthMiddleware: Middleware = {
      async onRequest({ request }) {
        request.headers.set(
          "Authorization",
          `Bearer ${config.platformAppToken}`
        );
        return request;
      },
    };
    platformClient.use(platformAuthMiddleware);
    platformClient.use(normalizeHttpErrors);
    platformApiInstance = platformClient;
  }
}

export function getClient(): ReturnType<typeof createClient<paths>> {
  if (!clientInstance) {
    throw new Error(
      "Chatwoot client not initialized. Call initializeClient() first."
    );
  }
  return clientInstance;
}

/** Returns a client for documented public Client API routes without credentials. */
export function getClientApiClient(): ReturnType<typeof createClient<paths>> {
  if (!clientApiInstance) {
    throw new Error(
      "Client API client not initialized. Call initializeClient() first."
    );
  }
  return clientApiInstance;
}

/** Returns a Platform API client authenticated only with the separate app token. */
export function getPlatformApiClient(): ReturnType<typeof createClient<paths>> {
  if (!platformApiInstance) {
    throw new Error(
      "Platform API client is unavailable. Configure CHATWOOT_PLATFORM_APP_TOKEN to use Platform API tools."
    );
  }
  return platformApiInstance;
}
