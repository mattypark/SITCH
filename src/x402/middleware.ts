// x402-express middleware config.
// Implementation lands on branch: feature/x402-middleware
//
// Behavior:
//  - First request with no X-Payment header -> 402 Payment Required + payment terms.
//  - Second request with X-Payment header  -> verify + settle via facilitator, then next().
//
// Pricing source: env X402_PRICE_USDC.
// Receiving address: env X402_RECEIVING_ADDRESS.

export {};
