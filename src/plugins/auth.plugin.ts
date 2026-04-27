import fp from "fastify-plugin";
import type { FastifyReply, FastifyRequest } from "fastify";
import { InMemoryNonceStore } from "../lib/auth/nonce-store";
import { RedisNonceStore } from "../lib/auth/redis-nonce-store";
import { getSecret } from "../lib/auth/secrets";
import {
  createHmacSignature,
  createSignatureBaseString,
  verifySignature,
} from "../lib/auth/signature";

declare module "fastify" {
  interface FastifyInstance {
    authenticateRequest: (
      request: FastifyRequest,
      reply: FastifyReply,
    ) => Promise<void>;
  }
}

async function registerAuthPlugin(app: import("fastify").FastifyInstance) {
  const nonceStore = app.redis
    ? new RedisNonceStore(app.redis)
    : new InMemoryNonceStore();

  const isAuthOptional = app.appConfig.AUTH_OPTIONAL;

  if (isAuthOptional && app.appConfig.AUTH_KEYS.size === 0) {
    app.decorate(
      "authenticateRequest",
      async (_request: FastifyRequest, _reply: FastifyReply) => {
        // No-op: allow all requests through when auth is optional and no keys configured
      },
    );
    return;
  }

  app.decorate(
    "authenticateRequest",
    async (request: FastifyRequest, reply: FastifyReply) => {
      if (isAuthOptional) {
        const hasAuthHeaders =
          request.headers["x-dpg-key"] &&
          request.headers["x-dpg-timestamp"] &&
          request.headers["x-dpg-nonce"] &&
          request.headers["x-dpg-signature"];

        if (!hasAuthHeaders) {
          return;
        }
      }

      const keyId = request.headers["x-dpg-key"];
      const timestamp = request.headers["x-dpg-timestamp"];
      const nonce = request.headers["x-dpg-nonce"];
      const signature = request.headers["x-dpg-signature"];

      if (!keyId || !timestamp || !nonce || !signature) {
        return reply.code(401).send({ message: "Missing auth headers" });
      }

      if (
        Array.isArray(keyId) ||
        Array.isArray(timestamp) ||
        Array.isArray(nonce) ||
        Array.isArray(signature)
      ) {
        return reply.code(401).send({ message: "Invalid auth headers" });
      }

      const secret = getSecret(app.appConfig.AUTH_KEYS, keyId);

      if (!secret) {
        return reply.code(401).send({ message: "Invalid key" });
      }

      const requestTimestamp = Number(timestamp);

      if (!Number.isFinite(requestTimestamp)) {
        return reply.code(401).send({ message: "Invalid timestamp" });
      }

      const now = Math.floor(Date.now() / 1000);
      if (
        Math.abs(now - requestTimestamp) > app.appConfig.AUTH_MAX_SKEW_SECONDS
      ) {
        return reply.code(401).send({ message: "Request expired" });
      }

      const nonceKey = `nonce:${keyId}:${nonce}`;
      const accepted = await nonceStore.setIfAbsent(
        nonceKey,
        app.appConfig.AUTH_NONCE_TTL_SECONDS,
      );

      if (!accepted) {
        return reply.code(401).send({ message: "Replay detected" });
      }

      const baseString = createSignatureBaseString(
        request.method,
        request.url,
        timestamp,
        nonce,
      );
      const expectedSignature = createHmacSignature(baseString, secret);

      if (!verifySignature(expectedSignature, signature)) {
        return reply.code(401).send({ message: "Invalid signature" });
      }
    },
  );
}

export const authPlugin = fp(registerAuthPlugin, {
  name: "auth-plugin",
});
