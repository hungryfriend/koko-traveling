import { handleRequest } from "./app";
import { logEvent } from "./lib/log";
import type { Env } from "./types";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
  async scheduled(
    _controller: ScheduledController,
    _env: Env,
    _ctx: ExecutionContext,
  ): Promise<void> {
    // Cron Triggers are added in a later phase (daily static rebuild).
    // Never write artificial keepalive rows to the database from here.
    logEvent("scheduled_noop");
  },
} satisfies ExportedHandler<Env>;
