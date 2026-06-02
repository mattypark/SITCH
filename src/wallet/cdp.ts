// Coinbase CDP Agentic Wallet integration.
// Implementation lands on branch: feature/agentkit-wallet
//
// Server-side responsibilities:
//  - Load CDP server wallet from env (CDP_API_KEY_NAME, CDP_API_KEY_PRIVATE_KEY).
//  - Expose receiving address for x402 payment terms.
//  - Optional: caller-side demo signer for end-to-end test (signs USDC transfer
//    and produces an X-Payment header for the second request).
//
// Ref: https://www.coinbase.com/developer-platform/discover/launches/agentic-wallets

export {};
