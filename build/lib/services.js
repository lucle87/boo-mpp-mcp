// Catalog fleet MPP/Tempo cua Boo -> tool MCP.
// Chi gom server DANG SONG (rug-check, tempo-pulse, mpp-qr-tempo, weather-window da chet -> bo).
const BOO = "https://booapi-tempo.vercel.app";
const RUG_SOL = "https://sol-rugcheck.vercel.app";
const VN = "https://vn-crypto-pulse.vercel.app";
const REG = "https://registry-pulse.vercel.app";
const RH = "https://rh-chain-tempo.vercel.app";
export const TOOLS = [
    // ===== SAFETY =====
    {
        key: "token_rugcheck",
        title: "Token rug check (Solana / Robinhood Chain)",
        description: "Safety check a token BEFORE buying or swapping. Returns GO/CAUTION/DANGER. Solana: freeze/mint authority, transfer controls, holder concentration. Robinhood Chain: holder concentration, burned %, scam flags. Use for any unfamiliar token.",
        input: {
            token: { type: "string", required: true, desc: "Solana mint (base58) or Robinhood Chain contract address (0x...)." },
            chain: { type: "string", required: true, desc: "Chain: solana or rhchain.", enum: ["solana", "rhchain"] },
        },
        routeBy: "chain",
        routes: {
            solana: { url: `${RUG_SOL}/api/rugcheck`, priceUsd: 0.02, body: (a) => ({ token: a.token }) },
            rhchain: { url: `${RH}/api/rugcheck`, priceUsd: 0.01, body: (a) => ({ address: a.token }) },
        },
    },
    {
        key: "wallet_sanctions",
        title: "OFAC sanctions screen",
        description: "Screens a wallet address against OFAC sanctions lists. Use for compliance before accepting funds.",
        input: { address: { type: "string", required: true, desc: "Wallet address." } },
        route: { url: `${BOO}/api/sanctions`, priceUsd: 0.01, body: (a) => ({ address: a.address }) },
    },
    {
        key: "wallet_risk",
        title: "Wallet risk profile",
        description: "Risk profile for a wallet: activity, exposure, flags. Use before trusting or sending funds to an address.",
        input: {
            wallet: { type: "string", required: true, desc: "Wallet address." },
            chain: { type: "string", required: true, desc: "Chain: eth, bnb, base, solana." },
        },
        route: { url: `${BOO}/api/wallet`, priceUsd: 0.01, body: (a) => ({ wallet: a.wallet, chain: a.chain }) },
    },
    // ===== TOKEN DATA =====
    {
        key: "token_price",
        title: "Token price & liquidity",
        description: "Live price, liquidity, 24h volume, FDV and market cap for a token from DEX pairs.",
        input: {
            token: { type: "string", required: true, desc: "Token contract / mint address." },
            chain: { type: "string", desc: "Optional chain hint: eth, bnb, base, solana." },
        },
        route: { url: `${BOO}/api/price`, priceUsd: 0.01, body: (a) => ({ token: a.token, chain: a.chain }) },
    },
    {
        key: "token_supply",
        title: "Token supply info",
        description: "Total supply, circulating supply and decimals for a token.",
        input: {
            token: { type: "string", required: true, desc: "Token contract address." },
            chain: { type: "string", required: true, desc: "Chain: eth, bnb, base, solana." },
        },
        route: { url: `${BOO}/api/supply`, priceUsd: 0.01, body: (a) => ({ token: a.token, chain: a.chain }) },
    },
    {
        key: "token_snapshot",
        title: "Token snapshot (price + supply + safety)",
        description: "One-shot token overview: price, supply and safety flags combined. Cheaper than three separate calls.",
        input: {
            token: { type: "string", required: true, desc: "Token contract address." },
            chain: { type: "string", required: true, desc: "Chain: eth, bnb, base, solana." },
        },
        route: { url: `${BOO}/api/snapshot`, priceUsd: 0.015, body: (a) => ({ token: a.token, chain: a.chain }) },
    },
    // ===== MARKET / DEFI =====
    {
        key: "fear_greed",
        title: "Crypto Fear & Greed index",
        description: "Current Crypto Fear & Greed index (0-100) and label. Gauges overall market sentiment. No input.",
        input: {},
        route: { url: `${BOO}/api/feargreed`, priceUsd: 0.005, body: () => ({}) },
    },
    {
        key: "gas_oracle",
        title: "EVM gas oracle",
        description: "Current gas prices (slow/average/fast) on an EVM chain.",
        input: { chain: { type: "string", desc: "Chain: eth, bnb, base (default eth)." } },
        route: { url: `${BOO}/api/gas`, priceUsd: 0.005, body: (a) => ({ chain: a.chain }) },
    },
    {
        key: "ens_resolve",
        title: "ENS name resolver",
        description: "Resolve an ENS name to an address, or an address back to its ENS name.",
        input: { query: { type: "string", required: true, desc: "ENS name (vitalik.eth) or address (0x...)." } },
        route: { url: `${BOO}/api/ens`, priceUsd: 0.005, body: (a) => ({ query: a.query }) },
    },
    {
        key: "defi_tvl",
        title: "DeFi protocol TVL",
        description: "Total value locked and recent change for a DeFi protocol.",
        input: { protocol: { type: "string", required: true, desc: "Protocol slug (aave, uniswap, lido...)." } },
        route: { url: `${BOO}/api/tvl`, priceUsd: 0.01, body: (a) => ({ protocol: a.protocol }) },
    },
    {
        key: "defi_yields",
        title: "DeFi yield finder",
        description: "Find yield/farming opportunities, optionally filtered by symbol, chain, or safety.",
        input: {
            symbol: { type: "string", desc: "Token symbol to filter (USDC, ETH...)." },
            chain: { type: "string", desc: "Chain to filter." },
            limit: { type: "number", desc: "Max results." },
            safeOnly: { type: "boolean", desc: "true for lower-risk pools only." },
        },
        route: {
            url: `${BOO}/api/yields`,
            priceUsd: 0.01,
            body: (a) => ({ symbol: a.symbol, chain: a.chain, limit: a.limit, safeOnly: a.safeOnly }),
        },
    },
    {
        key: "chain_tvl",
        title: "Chain TVL overview",
        description: "Total value locked per blockchain, or for one chain. Compares ecosystem size.",
        input: { chain: { type: "string", desc: "Optional chain name to filter." } },
        route: { url: `${BOO}/api/chains`, priceUsd: 0.01, body: (a) => ({ chain: a.chain }) },
    },
    {
        key: "stablecoin_peg",
        title: "Stablecoin peg monitor",
        description: "Peg status and market cap of stablecoins. Detects a depeg event.",
        input: { symbol: { type: "string", desc: "Optional symbol (USDC, USDT, DAI...)." } },
        route: { url: `${BOO}/api/stablecoins`, priceUsd: 0.01, body: (a) => ({ symbol: a.symbol }) },
    },
    {
        key: "derivatives_funding",
        title: "Perp funding & open interest",
        description: "Funding rates and open interest for a perpetual across exchanges. Reads leverage positioning.",
        input: { symbol: { type: "string", required: true, desc: "Asset symbol (BTC, ETH, SOL...)." } },
        route: { url: `${BOO}/api/derivatives`, priceUsd: 0.01, body: (a) => ({ symbol: a.symbol }) },
    },
    // ===== DOC QUYEN CUA RAIL NAY =====
    {
        key: "vietnam_crypto_news",
        title: "Vietnam crypto news (in English)",
        description: "What Vietnamese media is reporting about crypto, translated into English. Unique source: Vietnam is a top-3 crypto adoption market but its media is invisible to English-language agents. Use to catch regional narratives and regulatory news before they reach English press.",
        input: {
            query: { type: "string", desc: "Optional topic/keyword filter." },
            limit: { type: "number", desc: "Max articles." },
        },
        route: { url: `${VN}/api/news`, priceUsd: 0.02, body: (a) => ({ query: a.query, limit: a.limit }) },
    },
    {
        key: "company_registry_lookup",
        title: "Company registry lookup (GLEIF / UK / US)",
        description: "Look up a real company in official registries by name or id: GLEIF (global LEI), UK Companies House, US state registries. Use to verify a counterparty actually exists as a registered legal entity before doing business.",
        input: {
            query: { type: "string", required: true, desc: "Company name or registry id." },
            country: { type: "string", desc: "Country filter (uk, us...)." },
            type: { type: "string", desc: "Registry type (gleif, uk, us)." },
        },
        route: {
            url: `${REG}/api/company`,
            priceUsd: 0.05,
            body: (a) => ({ query: a.query, country: a.country, type: a.type }),
        },
    },
    // ===== ROBINHOOD CHAIN =====
    {
        key: "rhchain_health",
        title: "Robinhood Chain network health",
        description: "Live network health of Robinhood Chain (Ethereum L2 on Arbitrum Orbit, chain_id 4663): latest block, block time, gas, tx counts, ETH price. No input.",
        input: {},
        route: { url: `${RH}/api/health`, priceUsd: 0.005, body: () => ({}) },
    },
    {
        key: "rhchain_wallet",
        title: "Robinhood Chain wallet snapshot",
        description: "Wallet snapshot on Robinhood Chain: ETH balance (+USD), tx count, account type, scam/reputation flags, optionally token holdings (deep=true).",
        input: {
            address: { type: "string", required: true, desc: "Wallet address (0x...)." },
            deep: { type: "boolean", desc: "true to also return token holdings." },
        },
        route: { url: `${RH}/api/wallet`, priceUsd: 0.01, body: (a) => ({ address: a.address, deep: a.deep }) },
    },
    {
        key: "rhchain_wallet_score",
        title: "Robinhood Chain wallet activity score",
        description: "Activity score (0-100) and tier for a Robinhood Chain wallet.",
        input: { address: { type: "string", required: true, desc: "Wallet address (0x...)." } },
        route: { url: `${RH}/api/score`, priceUsd: 0.01, body: (a) => ({ address: a.address }) },
    },
    {
        key: "rhchain_token_screener",
        title: "Robinhood Chain token screener",
        description: "Screen tokens on Robinhood Chain by holders: tokenized Stock Tokens (NVDA, TSLA, MSTR...) and community tokens.",
        input: {
            query: { type: "string", desc: "Name or symbol to search." },
            stockOnly: { type: "boolean", desc: "true for only tokenized Stock Tokens." },
            limit: { type: "number", desc: "Max results." },
        },
        route: {
            url: `${RH}/api/tokens`,
            priceUsd: 0.008,
            body: (a) => ({ query: a.query, stockOnly: a.stockOnly, limit: a.limit }),
        },
    },
    {
        key: "rhchain_token_detail",
        title: "Robinhood Chain token detail",
        description: "Detail for one token on Robinhood Chain: symbol, holders, supply, price, market cap, 24h volume.",
        input: { address: { type: "string", required: true, desc: "Token contract address (0x...)." } },
        route: { url: `${RH}/api/token`, priceUsd: 0.008, body: (a) => ({ address: a.address }) },
    },
    {
        key: "rhchain_tx",
        title: "Robinhood Chain transaction lookup",
        description: "Look up a transaction on Robinhood Chain by hash: status, method, from/to, value, fee, block, timestamp.",
        input: { hash: { type: "string", required: true, desc: "Transaction hash (0x...)." } },
        route: { url: `${RH}/api/tx`, priceUsd: 0.005, body: (a) => ({ hash: a.hash }) },
    },
    {
        key: "rhchain_trending",
        title: "Robinhood Chain trending tokens",
        description: "Trending tokens on Robinhood Chain by 24h volume. Stock Tokens excluded unless includeStock=true.",
        input: {
            limit: { type: "number", desc: "Max results." },
            includeStock: { type: "boolean", desc: "true to include tokenized Stock Tokens." },
        },
        route: { url: `${RH}/api/trending`, priceUsd: 0.008, body: (a) => ({ limit: a.limit, includeStock: a.includeStock }) },
    },
    {
        key: "rhchain_burn",
        title: "Robinhood Chain token burn stats",
        description: "Burn stats for a token on Robinhood Chain: amount sent to burn addresses and % of total supply burned. Verifies deflationary claims.",
        input: { address: { type: "string", required: true, desc: "Token contract address (0x...)." } },
        route: { url: `${RH}/api/burn`, priceUsd: 0.005, body: (a) => ({ address: a.address }) },
    },
];
export function resolveRoute(tool, args) {
    if (tool.route)
        return tool.route;
    if (tool.routeBy && tool.routes) {
        const k = String(args[tool.routeBy] ?? "").toLowerCase();
        const r = tool.routes[k];
        if (!r)
            throw new Error(`Unsupported ${tool.routeBy}: "${k}". Supported: ${Object.keys(tool.routes).join(", ")}.`);
        return r;
    }
    throw new Error(`Tool ${tool.key} has no route configured.`);
}
export function displayPrice(tool) {
    if (tool.route)
        return tool.route.priceUsd;
    if (tool.routes)
        return Math.max(...Object.values(tool.routes).map((r) => r.priceUsd));
    return 0;
}
