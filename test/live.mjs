import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

test("live Worker over MCP stdio without payments", async t => {
  const client = new Client({ name: "smoke", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath, args: ["dist/index.js"], env: { BASE_PRIVATE_KEY: "" }
  });
  t.after(() => client.close());
  await client.connect(transport);
  assert.equal(client.getServerVersion().name, "base-x402-mcp");
  t.diagnostic("initialize OK");
  const { tools } = await client.listTools();
  const schemas = Object.fromEntries(tools.map(tool => [tool.name, tool.inputSchema]));
  const expected = {
    verify_base_usdc_receipt: ["tx", "to"], verify_base_usdc_receipt_batch: ["checks"],
    html_to_markdown: ["url"], check_base_wallet: ["address"], get_base_gas: [], get_x402_service_info: []
  };
  assert.equal(tools.length, 6);
  for (const [name, fields] of Object.entries(expected)) {
    assert.equal(schemas[name].type, "object");
    assert.deepEqual(schemas[name].required ?? [], fields);
    assert.deepEqual(Object.keys(schemas[name].properties), fields);
  }
  const checks = schemas.verify_base_usdc_receipt_batch.properties.checks;
  assert.deepEqual([checks.minItems, checks.maxItems], [1, 10]);
  assert.deepEqual(checks.items.required, ["tx", "to"]);
  t.diagnostic("tools/list OK");
  const call = (name, args = {}) => client.callTool({ name, arguments: args });
  const info = (await call("get_x402_service_info")).structuredContent;
  assert.equal(info.discoveryStatus, 200);
  assert.ok(info.resources.some(r => r.url.endsWith("/v1/base-gas") && r.price === "0.01"));
  t.diagnostic("discovery OK");
  for (const [name, fields] of Object.entries(expected)) {
    if (name === "get_x402_service_info") continue;
    const receipt = { tx: "0x" + "a".repeat(64), to: "0x" + "1".repeat(40) };
    const samples = { ...receipt, address: receipt.to, checks: [receipt], url: "https://example.com/" };
    const reply = await call(name, Object.fromEntries(fields.map(k => [k, samples[k]])));
    const data = reply.structuredContent;
    assert.equal(data.status, 402, JSON.stringify(data));
    assert.equal(data.paid, false);
    assert.equal(data.price, ["html_to_markdown", "get_base_gas"].includes(name) ? "0.01" : "0.02");
    assert.equal(data.chainId, 8453);
    assert.equal(data.payTo, "0x9c29c4eE3a819880467107291d63724B844Ab0cD");
    assert.match(data.instructions, /BASE_PRIVATE_KEY/);
    t.diagnostic(name + " 402 OK");
  }
});
