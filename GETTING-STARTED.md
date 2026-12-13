# Your first x402 video

Use [Studio](https://x402video.com/studio/) to connect your wallet, enter a prompt,
review the exact USDC quote, approve payment, and download the resulting MP4.
No account or API key is required.

For code, use the existing examples below with Node.js 20 or newer. Generation
is paid; check the [live catalog](https://api.x402video.com/) and the HTTP 402 quote
before making a purchase. Available video models are Seedance standard, Fast,
and Mini. Hailuo, Kling, and image generation are not currently sold here.

## Set up the examples

From the root of a local checkout of this repository:

```bash
npm install --no-save @x402/fetch @x402/evm viem tsx
npx tsx examples/create-wallet.ts
```

The wallet script creates a dedicated spending wallet locally and prints its
address and private key. Store the key privately. Fund only the spending amount
you intend to use with **USDC on Base mainnet**, sent to your own generated wallet
address. Payments are gasless for the buyer; no ETH is needed. Never share your
private key or seed phrase in an issue, prompt, screenshot, or chat.

## Generate a video

Set `BUYER_PRIVATE_KEY` securely in your local environment to the generated key,
then run:

```bash
npx tsx examples/buy-with-x402-fetch.ts "a corgi surfing a small wave at sunset, cinematic"
```

This example calls the standard Seedance 5-second 720p endpoint. The payment
client handles HTTP 402, signs a USDC payment locally, and retries. The script
prints the job ID, polls the free job endpoint, and prints the video URL when
complete. Download promptly: signed URLs expire after about 24 hours.

Review [the buyer example](examples/buy-with-x402-fetch.ts) before executing it;
it authorizes a paid call using the spending wallet. For custom parameters, use
the [pricing calculator](https://x402video.com/custom/) to inspect a quote first.
Only text-to-video is currently listed in the public catalog.

See the [agent guide](https://api.x402video.com/llms.txt),
[OpenAPI schema](https://api.x402video.com/openapi.json), and
[MCP setup](https://github.com/x402-video/mcp#readme) for integration details.
If a request fails, save the endpoint, error, job ID, time, and payment transaction
hash if available, then [report an issue](https://github.com/x402-video/web/issues/new?template=report-issue.yml).
