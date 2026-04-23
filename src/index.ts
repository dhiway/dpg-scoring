import "dotenv/config";
import { buildServer } from "./app/server";

async function main() {
  const server = await buildServer();

  try {
    await server.listen({
      host: server.appConfig.HOST,
      port: server.appConfig.PORT,
    });
  } catch (error) {
    server.log.error(error, "failed to start server");
    process.exit(1);
  }
}

void main();
