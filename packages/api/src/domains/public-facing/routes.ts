import { Hono } from "hono";
import { createSlidingWindowRateLimiter } from "./rate-limit.js";
import { resolvePublicShareToken } from "./resolve.js";

const resolveLimiter = createSlidingWindowRateLimiter({
  windowMs: 60_000,
  max: 60,
});

function clientKey(c: { req: { header: (name: string) => string | undefined } }): string {
  return c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || c.req.header("x-real-ip") || "unknown";
}

/** Unauthenticated public share resolve — mount before session middleware. */
export const publicShareRoutes = new Hono().get("/public/share/:token", async (c) => {
  if (!resolveLimiter.allow(clientKey(c))) {
    return c.json({ error: "Too many requests" }, 429);
  }

  const result = await resolvePublicShareToken(c.req.param("token"));
  if (!result.ok) {
    return c.json({ error: "Not found" }, 404);
  }
  return c.json(result.payload);
});
