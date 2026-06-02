import { Router } from "express";
import { z } from "zod";
// TODO(feature/x402-middleware): import paywall from "../x402/middleware.js"
// TODO(feature/orchestrator):    import { runPipeline } from "../orchestrator/orchestrator.js"

const QueryBody = z.object({
  query: z.string().min(3).max(500),
});

export const queryRouter: Router = Router();

// TODO(feature/x402-middleware): queryRouter.use(paywall)

queryRouter.post("/", async (req, res) => {
  const parsed = QueryBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "invalid_body", issues: parsed.error.issues });
  }

  // TODO(feature/orchestrator): const brief = await runPipeline(parsed.data.query)
  return res.status(501).json({
    error: "not_implemented",
    note: "scaffold only — implement on feature/orchestrator",
    received_query: parsed.data.query,
  });
});
