import { buildApp } from "./app";
import { registerLifecycleHooks } from "./lifecycle";

export async function buildServer() {
  const app = await buildApp();
  registerLifecycleHooks(app);
  return app;
}
