/**
 * Private, atomic storage for Chatwoot JWT tokens.
 */

import fs from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import type { ChatwootAuthTokens } from "./chatwoot-auth.js";

const CACHE_DIR = path.join(homedir(), ".chatwoot-mcp");
const CACHE_FILE_NAME = "tokens.json";

interface CachedTokens {
  baseUrl: string;
  email: string;
  tokens: ChatwootAuthTokens;
}

function isErrno(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

function assertOwner(uid: number | bigint, currentUid: number | undefined): void {
  if (currentUid === undefined) {
    throw new Error("Token cache ownership cannot be verified on this platform.");
  }
  if (Number(uid) !== currentUid) {
    throw new Error("Token cache ownership is not safe.");
  }
}

function validateDirectory(
  stat: Awaited<ReturnType<typeof fs.lstat>>,
  currentUid: number | undefined
): void {
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    throw new Error("Token cache directory must be a real directory.");
  }
  assertOwner(stat.uid, currentUid);
  const mode = Number(stat.mode) & 0o777;
  if ((mode & 0o077) !== 0 || (mode & 0o700) !== 0o700) {
    throw new Error("Token cache directory permissions must be restricted to its owner.");
  }
}

function validateCacheFile(
  stat: Awaited<ReturnType<typeof fs.stat>>,
  currentUid: number | undefined
): void {
  if (!stat.isFile()) {
    throw new Error("Token cache must be a regular file.");
  }
  assertOwner(stat.uid, currentUid);
  const mode = Number(stat.mode) & 0o777;
  if ((mode & 0o077) !== 0 || (mode & 0o600) !== 0o600) {
    throw new Error("Token cache file permissions must be restricted to its owner.");
  }
}

function isCachedTokens(value: unknown): value is CachedTokens {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const candidate = value as Partial<CachedTokens>;
  const tokens = candidate.tokens;
  return (
    typeof candidate.baseUrl === "string" &&
    typeof candidate.email === "string" &&
    typeof tokens === "object" && tokens !== null &&
    typeof tokens.uid === "string" &&
    typeof tokens.client === "string" &&
    typeof tokens.accessToken === "string" &&
    typeof tokens.expiry === "string"
  );
}

/** Creates an isolated token cache. The directory is injectable for temporary tests. */
export function createTokenCache(
  cacheDirectory: string,
  getCurrentUid: () => number | undefined = () => process.getuid?.()
) {
  const cacheFile = path.join(cacheDirectory, CACHE_FILE_NAME);

  async function ensureDirectory(): Promise<void> {
    await fs.mkdir(cacheDirectory, { recursive: true, mode: 0o700 });
    validateDirectory(await fs.lstat(cacheDirectory), getCurrentUid());
  }

  async function openExistingFile() {
    let before: Awaited<ReturnType<typeof fs.lstat>>;
    try {
      before = await fs.lstat(cacheFile);
    } catch (error) {
      if (isErrno(error, "ENOENT")) return null;
      throw error;
    }
    if (before.isSymbolicLink() || !before.isFile()) {
      throw new Error("Token cache must be a regular file, not a symbolic link.");
    }

    const noFollow = constants.O_NOFOLLOW ?? 0;
    const handle = await fs.open(cacheFile, constants.O_RDONLY | noFollow);
    try {
      const opened = await handle.stat();
      if (opened.dev !== before.dev || opened.ino !== before.ino) {
        throw new Error("Token cache changed while it was being checked.");
      }
      validateCacheFile(opened, getCurrentUid());
      return handle;
    } catch (error) {
      await handle.close();
      throw error;
    }
  }

  async function save(baseUrl: string, email: string, tokens: ChatwootAuthTokens): Promise<void> {
    await ensureDirectory();
    const existing = await openExistingFile();
    if (existing) await existing.close();

    const temporaryPath = path.join(cacheDirectory, `.tokens-${randomUUID()}.tmp`);
    const noFollow = constants.O_NOFOLLOW ?? 0;
    const handle = await fs.open(
      temporaryPath,
      constants.O_CREAT | constants.O_EXCL | constants.O_WRONLY | noFollow,
      0o600
    );
    try {
      await handle.chmod(0o600);
      const value: CachedTokens = { baseUrl, email, tokens };
      await handle.writeFile(JSON.stringify(value, null, 2), "utf8");
      await handle.sync();
      await handle.close();
      await fs.rename(temporaryPath, cacheFile);
      try {
        const directoryHandle = await fs.open(cacheDirectory, constants.O_RDONLY);
        await directoryHandle.sync();
        await directoryHandle.close();
      } catch {
        // Directory fsync is not supported on every platform; rename remains atomic.
      }
    } catch (error) {
      await handle.close().catch(() => undefined);
      await fs.unlink(temporaryPath).catch(() => undefined);
      throw error;
    }
  }

  async function load(baseUrl: string, email: string): Promise<ChatwootAuthTokens | null> {
    try {
      await ensureDirectory();
      const handle = await openExistingFile();
      if (!handle) return null;
      try {
        const contents = await handle.readFile("utf8");
        const cached: unknown = JSON.parse(contents);
        if (!isCachedTokens(cached) || cached.baseUrl !== baseUrl || cached.email !== email) return null;
        const expiryTimestamp = Number.parseInt(cached.tokens.expiry, 10);
        if (!Number.isFinite(expiryTimestamp) || expiryTimestamp <= Math.floor(Date.now() / 1000)) return null;
        return cached.tokens;
      } finally {
        await handle.close();
      }
    } catch {
      return null;
    }
  }

  async function clear(): Promise<void> {
    let directoryStat: Awaited<ReturnType<typeof fs.lstat>>;
    try {
      directoryStat = await fs.lstat(cacheDirectory);
    } catch (error) {
      if (isErrno(error, "ENOENT")) return;
      throw error;
    }
    validateDirectory(directoryStat, getCurrentUid());
    const existing = await openExistingFile();
    if (!existing) return;
    await existing.close();
    await fs.unlink(cacheFile);
  }

  return { save, load, clear };
}

const defaultCache = createTokenCache(CACHE_DIR);

/** Save tokens using the default per-user cache directory. */
export async function saveTokens(
  baseUrl: string,
  email: string,
  tokens: ChatwootAuthTokens
): Promise<void> {
  try {
    await defaultCache.save(baseUrl, email, tokens);
  } catch {
    // Cache failures must not log credentials or prevent an authenticated request.
  }
}

/** Load tokens using the default per-user cache directory. */
export async function loadTokens(baseUrl: string, email: string): Promise<ChatwootAuthTokens | null> {
  return defaultCache.load(baseUrl, email);
}

/** Clear tokens from the default per-user cache directory. */
export async function clearTokens(): Promise<void> {
  try {
    await defaultCache.clear();
  } catch {
    // A cache that cannot be validated is intentionally left untouched.
  }
}
