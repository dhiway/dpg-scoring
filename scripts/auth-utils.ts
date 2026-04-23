import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

interface AuthKeysFile {
  keys: Array<{
    keyId: string;
    secret: string;
  }>;
}

export function readJsonFile<T>(filePath: string): T {
  const resolvedFilePath = path.isAbsolute(filePath)
    ? filePath
    : path.join(process.cwd(), filePath);

  return JSON.parse(fs.readFileSync(resolvedFilePath, "utf8")) as T;
}

export function getSecretForKey(keyId: string) {
  const authKeys = readJsonFile<AuthKeysFile>("config/auth.keys.json");
  const entry = authKeys.keys.find((key) => key.keyId === keyId);

  if (!entry) {
    throw new Error(`No secret found for key id: ${keyId}`);
  }

  return entry.secret;
}

export function createSignature(
  method: string,
  requestUrl: URL,
  timestamp: string,
  nonce: string,
  secret: string,
) {
  const baseString = [
    method.toUpperCase(),
    requestUrl.pathname,
    timestamp,
    nonce,
  ].join("\n");
  const digest = crypto
    .createHmac("sha256", secret)
    .update(baseString)
    .digest("hex");
  return `sha256=${digest}`;
}

export function createSignedHeaders(
  method: string,
  requestUrl: URL,
  keyId: string,
) {
  const secret = getSecretForKey(keyId);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = crypto.randomUUID();
  const signature = createSignature(
    method,
    requestUrl,
    timestamp,
    nonce,
    secret,
  );

  return {
    "x-dpg-key": keyId,
    "x-dpg-timestamp": timestamp,
    "x-dpg-nonce": nonce,
    "x-dpg-signature": signature,
  };
}
