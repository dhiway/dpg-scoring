import fastifySwagger from "@fastify/swagger";
import fastifySwaggerUi from "@fastify/swagger-ui";
import fp from "fastify-plugin";
import { jsonSchemaTransform } from "fastify-type-provider-zod";

async function registerDocsPlugin(app: import("fastify").FastifyInstance) {
  await app.register(fastifySwagger, {
    openapi: {
      openapi: "3.1.0",
      info: {
        title: "DPG Scoring API",
        description:
          "Internal API for DPG scoring services, including AI-backed profile compatibility scoring.",
        version: "0.1.0",
      },
      servers: [
        {
          url: "/",
          description: "Current server",
        },
      ],
      tags: [
        {
          name: "system",
          description: "Public system and health endpoints",
        },
        {
          name: "match-score",
          description: "Protected AI-backed compatibility scoring endpoints",
        },
      ],
      components: {
        securitySchemes: {
          DpgKey: {
            type: "apiKey",
            in: "header",
            name: "x-dpg-key",
            description: "Client key id from config/auth.keys.json",
          },
          DpgTimestamp: {
            type: "apiKey",
            in: "header",
            name: "x-dpg-timestamp",
            description: "Unix timestamp in seconds used for request signing",
          },
          DpgNonce: {
            type: "apiKey",
            in: "header",
            name: "x-dpg-nonce",
            description: "Unique request nonce used for replay protection",
          },
          DpgSignature: {
            type: "apiKey",
            in: "header",
            name: "x-dpg-signature",
            description:
              "HMAC SHA-256 signature in the format sha256=<hex-hmac>",
          },
        },
      },
    },
    transform: jsonSchemaTransform,
  });

  await app.register(fastifySwaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: false,
    },
  });
}

export const docsPlugin = fp(registerDocsPlugin, {
  name: "docs-plugin",
});
