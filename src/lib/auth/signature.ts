import crypto from "node:crypto";

export const SIGNATURE_PREFIX = "sha256=";

export function createSignatureBaseString(
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
) {
  return [method.toUpperCase(), path, timestamp, nonce].join("\n");
}

export function createHmacSignature(baseString: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(baseString).digest("hex");
}

export function verifySignature(
  expectedHex: string,
  receivedSignature: string,
) {
  if (!receivedSignature.startsWith(SIGNATURE_PREFIX)) {
    return false;
  }

  const receivedHex = receivedSignature.slice(SIGNATURE_PREFIX.length);

  if (!/^[a-f0-9]+$/i.test(receivedHex)) {
    return false;
  }

  const expectedBuffer = Buffer.from(expectedHex, "hex");
  const receivedBuffer = Buffer.from(receivedHex, "hex");

  if (
    expectedBuffer.length === 0 ||
    expectedBuffer.length !== receivedBuffer.length
  ) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}
