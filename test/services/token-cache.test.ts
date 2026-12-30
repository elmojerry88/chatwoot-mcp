import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createTokenCache } from "../../src/services/token-cache.js";

const temporaryDirectories: string[] = [];

async function makeDirectory(mode = 0o700) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "chatwoot-token-cache-test-"));
  temporaryDirectories.push(dir);
  await fs.chmod(dir, mode);
  return dir;
}

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((dir) => fs.rm(dir, { recursive: true, force: true })));
});

describe("JWT token cache filesystem protections", () => {
  it("does not create a cache directory when clearing a cache that does not exist", async () => {
    const parent = await makeDirectory();
    const absentDirectory = path.join(parent, "not-created");
    const cache = createTokenCache(absentDirectory);

    await cache.clear();

    await expect(fs.stat(absentDirectory)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("writes atomically with owner-only directory and file permissions", async () => {
    const dir = await makeDirectory();
    const cache = createTokenCache(dir);
    const tokens = { accessToken: "synthetic-access", client: "synthetic-client", uid: "synthetic@example.test", expiry: "1999999999" };

    await cache.save("https://chatwoot.example.test", "synthetic@example.test", tokens);

    const directoryStat = await fs.stat(dir);
    const fileStat = await fs.stat(path.join(dir, "tokens.json"));
    expect(directoryStat.mode & 0o777).toBe(0o700);
    expect(fileStat.mode & 0o777).toBe(0o600);
    await expect(cache.load("https://chatwoot.example.test", "synthetic@example.test")).resolves.toEqual(tokens);
    expect((await fs.readdir(dir)).sort()).toEqual(["tokens.json"]);
  });

  it("never exposes a partially written cache during repeated atomic replacement", async () => {
    const dir = await makeDirectory();
    const cache = createTokenCache(dir);
    const cachePath = path.join(dir, "tokens.json");
    const makeTokens = (accessToken: string) => ({
      accessToken,
      client: "synthetic-client",
      uid: "synthetic@example.test",
      expiry: "1999999999",
    });
    const accepted = new Set(["synthetic-old-complete", "synthetic-new-complete"]);
    await cache.save("https://chatwoot.example.test", "synthetic@example.test", makeTokens("synthetic-old-complete"));

    const reader = async () => {
      for (let index = 0; index < 50; index += 1) {
        const parsed = JSON.parse(await fs.readFile(cachePath, "utf8")) as { tokens: { accessToken: string } };
        expect(accepted.has(parsed.tokens.accessToken)).toBe(true);
      }
    };
    const writer = async () => {
      for (let index = 0; index < 20; index += 1) {
        const token = index % 2 ? "synthetic-old-complete" : "synthetic-new-complete";
        await cache.save("https://chatwoot.example.test", "synthetic@example.test", makeTokens(token));
      }
    };

    await Promise.all([reader(), writer()]);

    expect((await fs.readdir(dir)).sort()).toEqual(["tokens.json"]);
  });

  it("refuses a pre-existing directory accessible by group or other users", async () => {
    const dir = await makeDirectory(0o755);
    const cache = createTokenCache(dir);

    await expect(cache.save("https://chatwoot.example.test", "synthetic@example.test", {
      accessToken: "synthetic-access", client: "synthetic-client", uid: "synthetic@example.test", expiry: "1999999999",
    })).rejects.toThrow(/permissions/i);
    expect((await fs.stat(dir)).mode & 0o777).toBe(0o755);
    await expect(fs.stat(path.join(dir, "tokens.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("fails closed if the platform cannot verify cache ownership", async () => {
    const dir = await makeDirectory();
    const cache = createTokenCache(dir, () => undefined);

    await expect(cache.save("https://chatwoot.example.test", "synthetic@example.test", {
      accessToken: "synthetic-access",
      client: "synthetic-client",
      uid: "synthetic@example.test",
      expiry: "1999999999",
    })).rejects.toThrow(/ownership cannot be verified/i);
    await expect(fs.stat(path.join(dir, "tokens.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("fails closed for a pre-existing token file with unsafe permissions", async () => {
    const dir = await makeDirectory();
    const cachePath = path.join(dir, "tokens.json");
    await fs.writeFile(cachePath, JSON.stringify({
      baseUrl: "https://chatwoot.example.test",
      email: "synthetic@example.test",
      tokens: { accessToken: "synthetic-existing", client: "synthetic-client", uid: "synthetic@example.test", expiry: "1999999999" },
    }), { mode: 0o644 });
    await fs.chmod(cachePath, 0o644);
    const cache = createTokenCache(dir);

    await expect(cache.load("https://chatwoot.example.test", "synthetic@example.test")).resolves.toBeNull();
    await expect(cache.save("https://chatwoot.example.test", "synthetic@example.test", {
      accessToken: "synthetic-new", client: "synthetic-client", uid: "synthetic@example.test", expiry: "1999999999",
    })).rejects.toThrow(/permissions/i);
    expect((await fs.stat(cachePath)).mode & 0o777).toBe(0o644);
  });

  it("rejects a symlink cache file instead of reading or replacing its target", async () => {
    const dir = await makeDirectory();
    const target = path.join(dir, "outside.json");
    const link = path.join(dir, "tokens.json");
    await fs.writeFile(target, "synthetic-target-content", { mode: 0o600 });
    await fs.symlink(target, link);
    const cache = createTokenCache(dir);

    await expect(cache.load("https://chatwoot.example.test", "synthetic@example.test")).resolves.toBeNull();
    await expect(cache.save("https://chatwoot.example.test", "synthetic@example.test", {
      accessToken: "synthetic-new", client: "synthetic-client", uid: "synthetic@example.test", expiry: "1999999999",
    })).rejects.toThrow(/regular file|symbolic link/i);
    await expect(fs.readFile(target, "utf8")).resolves.toBe("synthetic-target-content");
  });
});
