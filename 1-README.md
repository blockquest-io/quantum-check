# BlockQuest quantum exposure checker

Free tool that tells you whether a public wallet address has its public key exposed on-chain today. Bitcoin, Ethereum (with USDT) and Tron (with USDT). Live at https://blockquest.io/en/quantum-check

This repository is the code that runs the tool, so you can check our privacy claims instead of trusting them.

## What it does and does not do

- Format and checksum checks run in your browser (`quantum-check.js`).
- The on-chain lookup runs in one of two modes:
  - Default: your browser sends the address to our server (`bq-quantum.py`). It queries public data sources, answers, and forgets the address. Nothing about the address is written to disk or to logs.
  - "Check in my browser only": the browser calls the public data services directly (mempool.space, blockstream.info, publicnode.com, TronGrid). The address never reaches our server. Those services see the address and your IP address.
- Rules used: a Bitcoin address is exposed if it has spent, or if it is Taproot (the key is in the output). An Ethereum or Tron account that has sent any transaction is exposed, because every signature reveals the key. A receive-only account shows only the address (a hash of the key).
- Results say "exposed on-chain today" or "not exposed today". This can change after any spend or address reuse. The tool never says "safe" or "unsafe", does not label who owns an address, and is not financial advice.
- Batch mode: up to 100 addresses pasted or uploaded as CSV or text. Parsing and the results table stay in the browser.

## What we keep

- Anonymous counters per day: network, address type and exposure level. No addresses, no IPs.
- Newsletter signups are separate and optional: email, date, language, and the network and level of the last result. Never the address. Stored in `subscribers.csv`, readable only by the service user. See `subscribe()`.

## Verify it

- `nginx-api.conf` shows that `/api/` has `access_log off`, and that X-Real-IP and X-Forwarded-For are blanked before proxying.
- `bq-quantum.service` shows the service sends stdout to null and runs with a sandboxed, ephemeral user.
- `bq-quantum.py` is stdlib-only Python. Search it for file writes: only `stats.json` (counters) and `subscribers.csv` (signups).
- Caveat: the site is served through Cloudflare, so requests pass through Cloudflare in transit like any proxied website. "Check in my browser only" avoids our server and Cloudflare for the lookup.

## Run it

    BQ_DATA=/tmp/bq python3 bq-quantum.py     # listens on 127.0.0.1:8787
    curl -X POST localhost:8787/api/scan -d '{"a":"1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"}'

Serve `quantum-check.js` from a page that has the form elements it expects (see the live page for the markup).

## Data sources

mempool.space and blockstream.info (Bitcoin), publicnode.com JSON-RPC (Ethereum, Base, Arbitrum, Optimism, Polygon), TronGrid (Tron). Their availability and rate limits apply.

## License

MIT. See LICENSE.

Made by BlockQuest (https://blockquest.io), blockchain payment infrastructure for businesses.
