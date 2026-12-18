# base-x402-mcp
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-josher0113-base-x402-mcp-d6c9471b/badge.svg)](https://www.tensorblock.co/mcp/servers/github-josher0113-base-x402-mcp-d6c9471b)


Local TypeScript MCP server over stdio for [Base Agent APIs](https://base-receipt-proof.likeable-quart.workers.dev). Verify native USDC receipts individually or in batches, inspect public wallet activity, estimate gas and extract Markdown.

Start with Node.js 22+, npm and Git. Run `npx -y github:josher0113/base-x402-mcp` through your MCP client. The process waits for JSON-RPC on stdin.

| Tool | Required arguments | USDC per call |
|---|---|---:|
| get_x402_service_info | `{}` | Free |
| verify_base_usdc_receipt | `tx`, `to` | 0.02 |
| verify_base_usdc_receipt_batch | `checks` array of 1–10 objects with `tx` and `to` | 0.02 total |
| html_to_markdown | `url` (public HTTP or HTTPS, up to 2048 characters) | 0.01 |
| check_base_wallet | `address` | 0.02 |
| get_base_gas | `{}` | 0.01 |
| check_x402_seller | `url`, optional `method` | Free; keyless vet402 lookup |

Use a 32-byte transaction hash and 20-byte addresses, all hex prefixed with `0x`. The `to` field is the expected recipient of the transfer you are checking. Discovery status reflects catalog reachability only.

## Check a batch from the terminal

Use Node.js 22+, npm and Git. No MCP host is required. Save this example as `checks.json` and replace the sample values with public Base transaction hashes and expected recipients. Include up to ten entries.

```json
{
  "checks": [
    {
      "tx": "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      "to": "0x1111111111111111111111111111111111111111"
    }
  ]
}
```

Get a free live quote. This sends the checks to the API and disables signing even when a buyer key is configured.

```sh
npx -y github:josher0113/base-x402-mcp --batch < checks.json
```

In PowerShell use `Get-Content -Raw checks.json | npx -y github:josher0113/base-x402-mcp --batch`.

Review the returned network, recipient and price. To **spend 0.02 USDC for the entire batch**, use a reviewed local build with the [buyer environment](#optional-buyer-payments) configured.

```sh
node dist/index.js --batch --pay-0.02-usdc < checks.json
```

The command writes JSON to stdout. A quote has `status: 402` and `paid: false`. For a purchased report, review each result and compare the transferred amount with the expected invoice amount. Pending or unavailable receipts need follow-up. Exit codes are 0 for a quote or successful request, 1 for a request error and 2 for invalid inputs or missing buyer configuration.

## Explore on Glama

Browse the [Base x402 MCP listing](https://glama.ai/mcp/servers/josher0113/base-x402-mcp) for tool details and quality checks. Use [MCP Inspector](https://glama.ai/mcp/inspector) to explore discovery without a wallet.

## Free seller preflight

`check_x402_seller` calls vet402's public, keyless `GET /api/v1/check` route. It returns vet402's recorded decision, `record_url` when one exists, and the seller directory. The call is free and read-only; it neither makes a purchase nor proves that this caller has paid. A Base Agent APIs HTTP 402 response is only an unpaid quote.

Canonical project logo: [SVG](https://raw.githubusercontent.com/josher0113/base-x402-mcp/main/assets/base-x402-mcp.svg).

Official project/operator X profile: none.

[Live vet402 check](https://vet402.com/api/v1/check?url=https%3A%2F%2Fbase-receipt-proof.likeable-quart.workers.dev%2Fv1%2Freceipt) · [vet402 seller directory](https://vet402.com/sellers) · [API reference](https://vet402.com/docs/api)

## Quick start

Merge the relevant configuration into your client and restart. Ask it to call `get_x402_service_info` with `{}`, then try `get_base_gas` to see the live price without a key.

### Claude Desktop

Edit `claude_desktop_config.json` in Developer settings.

```json
{
  "mcpServers": {
    "base-x402": {
      "command": "npx",
      "args": [
        "-y",
        "github:josher0113/base-x402-mcp"
      ]
    }
  }
}
```

### Cursor

Use `~/.cursor/mcp.json`.

```json
{
  "mcpServers": {
    "base-x402": {
      "command": "npx",
      "args": [
        "-y",
        "github:josher0113/base-x402-mcp"
      ]
    }
  }
}
```

### Windsurf

Use `~/.codeium/windsurf/mcp_config.json`.

```json
{
  "mcpServers": {
    "base-x402": {
      "command": "npx",
      "args": [
        "-y",
        "github:josher0113/base-x402-mcp"
      ]
    }
  }
}
```

On Windows, if the host cannot launch npx directly, use `"command": "cmd"` and `"args": ["/c", "npx", "-y", "github:josher0113/base-x402-mcp"]`.

## Optional buyer payments

Without a key, paid tools send the arguments to the Worker and return an MCP tool error with structured HTTP 402 terms. No wallet is bundled. Keep sensitive URLs out of requests and treat downloaded content as untrusted.

To enable automatic payments, inject `BASE_PRIVATE_KEY` into the server process via your client's secure environment configuration. Use a dedicated low-balance buyer account with Base USDC and a 0x-prefixed 32-byte key. Never put the key in chat, tool arguments or source control. For funded use, review and pin the GitHub revision by appending `#<commit SHA>` to the package spec or run a reviewed local build.

**Each paid invocation can authorize a real payment**, including repeated calls. Require tool confirmation in your host. There is no cumulative spending cap. The server checks the live x402 v2 exact challenge against the listed price, Base (8453), native USDC and service recipient `0x9c29c4eE3a819880467107291d63724B844Ab0cD`. The official x402 fetch client signs locally via viem and retries with payment authorization. The service facilitator handles settlement. Check settlement before retrying after timeouts.

## Development

Run `npm ci`, `npm run build`, then `npm test`. The stdio test clears buyer credentials for the child and checks live discovery and all five unsigned challenges. It does not exercise settlement. Commit the rebuilt `dist/index.js` for GitHub installs. Use `npm start` to launch locally.

[OpenAPI](https://base-receipt-proof.likeable-quart.workers.dev/openapi.json) · [Agent guide](https://base-receipt-proof.likeable-quart.workers.dev/llms.txt) · [MIT license](LICENSE)

