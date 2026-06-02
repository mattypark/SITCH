import "dotenv/config";
import express from "express";
import { queryRouter } from "./routes/query.js";

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/healthz", (_req, res) => {
  res.json({ ok: true, service: "pitchintel-backend", version: "0.1.0" });
});

app.get("/pricing", (_req, res) => {
  res.json({
    network: process.env.X402_NETWORK ?? "base-sepolia",
    asset: "USDC",
    per_query_usdc: process.env.X402_PRICE_USDC ?? "0.005",
    receiving_address: process.env.X402_RECEIVING_ADDRESS ?? null,
  });
});

app.use("/query", queryRouter);

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  console.log(`pitchintel-backend listening on :${port}`);
});
