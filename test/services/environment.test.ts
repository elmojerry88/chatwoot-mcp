import { describe, expect, it, vi } from "vitest";

const config = vi.hoisted(() => vi.fn());
vi.mock("dotenv", () => ({ default: { config } }));

import { loadDotEnv } from "../../src/services/environment.js";

describe("dotenv startup configuration", () => {
  it("loads local environment silently so stdio stdout stays available for JSON-RPC", () => {
    loadDotEnv();
    expect(config).toHaveBeenCalledWith({ quiet: true });
  });
});
