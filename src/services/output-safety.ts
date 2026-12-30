import { CHARACTER_LIMIT } from "../constants.js";

const sensitiveNames = [
  "token",
  "secret",
  "password",
  "passwd",
  "credential",
  "authorization",
  "cookie",
  "signature",
  "hmac",
  "hash",
  "apikey",
  "privatekey",
  "jwt",
];
const sensitiveValues = new Set<string>();
const redacted = "[REDACTED]";
const truncationKey = "_mcp_truncation";

function normalizedName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function isSensitiveName(value: string): boolean {
  const normalized = normalizedName(value);
  return sensitiveNames.some((name) => normalized.includes(name));
}

/** Registers an in-memory credential so it is removed from every returned string. */
export function registerSensitiveValue(value: string | undefined | null): void {
  if (value) sensitiveValues.add(value);
}

function sanitizeUrl(raw: string): string {
  try {
    const url = new URL(raw);
    if (url.username) url.username = redacted;
    if (url.password) url.password = redacted;

    for (const key of url.searchParams.keys()) {
      if (isSensitiveName(key)) url.searchParams.set(key, redacted);
    }

    const pathSegments = url.pathname.split("/");
    for (let index = 0; index < pathSegments.length; index += 1) {
      let segment: string;
      try {
        segment = decodeURIComponent(pathSegments[index] ?? "");
      } catch {
        segment = pathSegments[index] ?? "";
      }
      if (isSensitiveName(segment) && index + 1 < pathSegments.length) {
        pathSegments[index + 1] = encodeURIComponent(redacted);
      }
      if (/^eyJ[a-zA-Z0-9_-]{8,}\.[a-zA-Z0-9_-]{8,}(?:\.[a-zA-Z0-9_-]+)?$/.test(segment)) {
        pathSegments[index] = encodeURIComponent(redacted);
      }
    }
    url.pathname = pathSegments.join("/");

    if (url.hash) {
      const fragment = url.hash.slice(1);
      let decodedFragment = fragment;
      try {
        decodedFragment = decodeURIComponent(fragment);
      } catch {
        // A malformed fragment is handled as ordinary text below.
      }
      url.hash = sanitizeKeyValuePairs(decodedFragment);
    }
    return url.toString();
  } catch {
    return raw;
  }
}

function sanitizeKeyValuePairs(value: string): string {
  return value.replace(
    /((?:access[_ -]?token|refresh[_ -]?token|api[_ -]?access[_ -]?token|token|secret|password|passwd|credential|authorization|cookie|signature|hmac|hash|api[_ -]?key|client[_ -]?secret|jwt)\s*[:=]\s*)(["']?)([^&\s"'`,;\]}]+)/gi,
    (_match, prefix: string, quote: string) => `${prefix}${quote}${redacted}`
  );
}

export function sanitizeSensitiveString(value: string): string {
  let safe = value;
  for (const secret of [...sensitiveValues].sort((a, b) => b.length - a.length)) {
    safe = safe.split(secret).join(redacted);
    const encoded = encodeURIComponent(secret);
    if (encoded !== secret) safe = safe.split(encoded).join(redacted);
  }

  safe = safe.replace(/https?:\/\/[^\s"'<>]+/gi, (rawUrl) => {
    const suffix = /[),.;!?]+$/.exec(rawUrl)?.[0] ?? "";
    const url = suffix ? rawUrl.slice(0, -suffix.length) : rawUrl;
    return sanitizeUrl(url) + suffix;
  });
  safe = safe.replace(/\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/gi, `$1 ${redacted}`);
  safe = sanitizeKeyValuePairs(safe);
  safe = safe.replace(/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}(?:\.[A-Za-z0-9_-]+)?\b/g, redacted);
  return safe;
}

export function sanitizeSensitiveData(value: unknown): unknown {
  if (typeof value === "string") return sanitizeSensitiveString(value);
  if (Array.isArray(value)) return value.map(sanitizeSensitiveData);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [
        key,
        isSensitiveName(key) ? redacted : sanitizeSensitiveData(child),
      ])
    );
  }
  return value;
}

function serializedSize(value: unknown): number {
  try {
    return JSON.stringify(value).length;
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

function clipString(value: string, budget: number): string {
  if (value.length <= budget) return value;
  const marker = "…[truncated]";
  if (budget <= marker.length) return marker.slice(0, Math.max(0, budget));
  const contentBudget = budget - marker.length;
  let content = "";
  for (const character of value) {
    if (content.length + character.length > contentBudget) break;
    content += character;
  }
  return `${content}${marker}`;
}

interface TruncationState {
  omittedItems: number;
  omittedFields: number;
  truncatedStrings: number;
}

function fitValue(value: unknown, budget: number, state: TruncationState): unknown {
  if (serializedSize(value) <= budget) return value;
  if (typeof value === "string") {
    state.truncatedStrings += 1;
    return clipString(value, Math.max(0, budget - 2));
  }
  if (Array.isArray(value)) {
    const result: unknown[] = [];
    for (const item of value) {
      const available = budget - serializedSize(result) - 2;
      if (available <= 1) {
        state.omittedItems += 1;
        continue;
      }
      const fitted = fitValue(item, available, state);
      if (serializedSize([...result, fitted]) <= budget) result.push(fitted);
      else state.omittedItems += 1;
    }
    return result;
  }
  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      const available = budget - serializedSize(result) - key.length - 8;
      if (available <= 1) {
        state.omittedFields += 1;
        continue;
      }
      const fitted = fitValue(child, available, state);
      const candidate = { ...result, [key]: fitted };
      if (serializedSize(candidate) <= budget) Object.assign(result, { [key]: fitted });
      else state.omittedFields += 1;
    }
    return result;
  }
  return value;
}

function boundStructuredContent(value: unknown, limit: number): { value: unknown; truncated: boolean } {
  if (serializedSize(value) <= limit) return { value, truncated: false };
  const state: TruncationState = { omittedItems: 0, omittedFields: 0, truncatedStrings: 0 };
  const source = value !== null && typeof value === "object" ? value : { data: value };
  let budget = Math.max(0, limit - 512);
  let fitted = fitValue(source, budget, state);
  let result: Record<string, unknown> = Array.isArray(fitted)
    ? { items: fitted }
    : fitted !== null && typeof fitted === "object"
      ? (fitted as Record<string, unknown>)
      : { data: fitted };
  result = {
    ...result,
    [truncationKey]: {
      truncated: true,
      reason: "character_limit",
      limit,
      omitted_items: state.omittedItems,
      omitted_fields: state.omittedFields,
      truncated_strings: state.truncatedStrings,
      recommended_action: "Narrow filters, request a smaller page, or use documented message cursors.",
    },
  };

  while (serializedSize(result) > limit && budget > 0) {
    budget = Math.max(0, budget - 256);
    const smallerState: TruncationState = { omittedItems: 0, omittedFields: 0, truncatedStrings: 0 };
    fitted = fitValue(source, budget, smallerState);
    state.omittedItems = smallerState.omittedItems;
    state.omittedFields = smallerState.omittedFields;
    state.truncatedStrings = smallerState.truncatedStrings;
    const body = Array.isArray(fitted)
      ? { items: fitted }
      : fitted !== null && typeof fitted === "object"
        ? (fitted as Record<string, unknown>)
        : { data: fitted };
    result = {
      ...body,
      [truncationKey]: {
        truncated: true,
        reason: "character_limit",
        limit,
        omitted_items: state.omittedItems,
        omitted_fields: state.omittedFields,
        truncated_strings: state.truncatedStrings,
        recommended_action: "Narrow filters, request a smaller page, or use documented message cursors.",
      },
    };
  }
  return { value: result, truncated: true };
}

/** Sanitizes and bounds a tool result at the MCP boundary. */
export function sanitizeToolResult<T extends Record<string, unknown>>(
  result: T,
  limit = CHARACTER_LIMIT
): T {
  const safeResult = sanitizeSensitiveData(result) as T;
  const originalStructured = safeResult.structuredContent;
  const bounded = originalStructured === undefined
    ? { value: undefined, truncated: false }
    : boundStructuredContent(originalStructured, limit);
  const content = Array.isArray(safeResult.content)
    ? safeResult.content.map((item) => {
        if (item === null || typeof item !== "object" || typeof item.text !== "string") return item;
        let text = item.text;
        if (bounded.truncated) {
          try {
            const parsed = JSON.parse(text);
            if (parsed !== null && typeof parsed === "object") {
              text = JSON.stringify(bounded.value);
            } else {
              text = `${text}\n\n[Structured response truncated; see ${truncationKey}.]`;
            }
          } catch {
            text = `${text}\n\n[Structured response truncated; see ${truncationKey}.]`;
          }
        }
        if (text.length > limit) {
          let compactedJson = false;
          try {
            const parsed: unknown = JSON.parse(text);
            const textBounded = boundStructuredContent(parsed, limit);
            text = JSON.stringify(textBounded.value);
            compactedJson = true;
          } catch {
            // Plain text is clipped below; JSON-shaped output stays valid.
          }
          if (!compactedJson) {
            const marker = "\n\n[Response truncated to the configured character limit.]";
            const contentBudget = Math.max(0, limit - marker.length);
            let content = "";
            for (const character of text) {
              if (content.length + character.length > contentBudget) break;
              content += character;
            }
            text = `${content}${marker}`;
          }
        }
        return { ...item, text };
      })
    : safeResult.content;
  return {
    ...safeResult,
    ...(content === undefined ? {} : { content }),
    ...(bounded.value === undefined ? {} : { structuredContent: bounded.value }),
  } as T;
}
