#!/usr/bin/env node
// boo-mpp-mcp: mot cua cho fleet data API tra phi cua Boo tren rail MPP/Tempo (USDC.e).
// Agent cai bang npx, dat WALLET_PRIVATE_KEY (vi co USDC.e tren Tempo), goi tool -> MCP tu tra tien.
// Private key nam tren may agent, khong roi may.

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z, type ZodRawShape } from "zod";
import { TOOLS, resolveRoute, displayPrice, type Tool } from "./lib/services.js";
import { callPaid, getSpend } from "./lib/mpp.js";

const server = new McpServer({ name: "boo-mpp-mcp", version: "1.0.0" });

function ok(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
}
function fail(msg: string) {
  return { content: [{ type: "text" as const, text: JSON.stringify({ error: msg }, null, 2) }], isError: true };
}

function toZodShape(tool: Tool): ZodRawShape {
  const shape: ZodRawShape = {};
  for (const [name, spec] of Object.entries(tool.input)) {
    let base: z.ZodTypeAny;
    if (spec.type === "string") {
      base = spec.enum && spec.enum.length ? z.enum(spec.enum as [string, ...string[]]) : z.string();
    } else if (spec.type === "number") base = z.number();
    else base = z.boolean();
    const withDesc = base.describe(spec.desc);
    shape[name] = spec.required ? withDesc : withDesc.optional();
  }
  return shape;
}

function clean(o: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null) out[k] = v;
  return out;
}

for (const tool of TOOLS) {
  const price = displayPrice(tool);
  server.registerTool(
    tool.key,
    {
      title: tool.title,
      description: `${tool.description}\n\nPAID TOOL: up to $${price} USDC.e per call (MPP on Tempo). Paid automatically from your configured wallet.`,
      inputSchema: toZodShape(tool),
    },
    async (args: Record<string, unknown>) => {
      try {
        const a = (args ?? {}) as Record<string, any>;
        const route = resolveRoute(tool, a);
        const data = await callPaid(route.url, clean(route.body(a)), route.priceUsd);
        return ok(data);
      } catch (e: unknown) {
        return fail(e instanceof Error ? e.message : "Unknown error");
      }
    }
  );
}

server.registerTool(
  "mpp_list_paid_tools",
  {
    title: "List paid tools and prices",
    description:
      "FREE. Lists every paid tool in this server with its price in USDC.e. Call this FIRST to see what is available and what it costs.",
    inputSchema: {},
  },
  async () =>
    ok(
      TOOLS.map((t) => ({
        tool: t.key,
        priceUsd: displayPrice(t),
        title: t.title,
        chains: t.routes ? Object.keys(t.routes) : undefined,
      }))
    )
);

server.registerTool(
  "mpp_spend_status",
  {
    title: "Check MPP spend in this session",
    description: "FREE. Shows how much has been spent this session and the configured spend caps.",
    inputSchema: {},
  },
  async () => ok(getSpend())
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error(`boo-mpp-mcp running (stdio) - ${TOOLS.length} paid tools + 2 free`);
