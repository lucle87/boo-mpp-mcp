// Lop MPP: tu tra tien khi endpoint tra 402 (rail Tempo, USDC.e).
// Private key nam TREN MAY AGENT (env), khong roi may.
// Co spend cap vi MPP mac dinh khong gioi han chi tieu.

import { Mppx, tempo } from "mppx/client";
import { privateKeyToAccount } from "viem/accounts";

const USDC_DECIMALS = 6;

function envNum(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const MAX_USD_PER_CALL = envNum("MAX_USD_PER_CALL", 0.05);
const MAX_USD_TOTAL = envNum("MAX_USD_TOTAL", 5);

let spentUsd = 0;

export function getSpend() {
  return { spentUsd, maxUsdTotal: MAX_USD_TOTAL, maxUsdPerCall: MAX_USD_PER_CALL, rail: "MPP / Tempo (USDC.e)" };
}

let cached: { fetch: (input: any, init?: any) => Promise<Response> } | null = null;

function getPayFetch() {
  if (cached) return cached;

  const pk = process.env.WALLET_PRIVATE_KEY;
  if (!pk) {
    throw new Error(
      "WALLET_PRIVATE_KEY is not set. These tools call paid APIs (USDC.e on Tempo via MPP). " +
        "Set WALLET_PRIVATE_KEY in your MCP config to a wallet holding USDC.e on Tempo."
    );
  }
  const key = (pk.startsWith("0x") ? pk : "0x" + pk) as `0x${string}`;
  const account = privateKeyToAccount(key);

  // Mppx.create polyfill globalThis.fetch mac dinh -> tat di, chi dung mppx.fetch,
  // de khong lam anh huong cac fetch khac trong tien trinh.
  const mppx = Mppx.create({
    methods: [tempo({ account })],
    polyfill: false,
  } as any);

  cached = { fetch: (input: any, init?: any) => (mppx as any).fetch(input, init) };
  return cached;
}

/** Goi mot endpoint tra phi tren rail Tempo. Tu tra tien qua MPP neu gap 402. */
export async function callPaid(url: string, body: unknown, priceUsd: number): Promise<unknown> {
  if (priceUsd > MAX_USD_PER_CALL) {
    throw new Error(
      `This call costs $${priceUsd} which exceeds MAX_USD_PER_CALL ($${MAX_USD_PER_CALL}). ` +
        `Raise MAX_USD_PER_CALL in the MCP config to allow it.`
    );
  }
  if (spentUsd + priceUsd > MAX_USD_TOTAL) {
    throw new Error(
      `Session spend cap reached: spent $${spentUsd.toFixed(4)} of MAX_USD_TOTAL ($${MAX_USD_TOTAL}). ` +
        `Raise MAX_USD_TOTAL or restart the MCP server to reset.`
    );
  }

  const c = getPayFetch();
  const res = await c.fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Upstream ${res.status}: ${text.slice(0, 300) || res.statusText}`);
  }

  spentUsd += priceUsd;
  return await res.json();
}
