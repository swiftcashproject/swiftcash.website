import { useState, useEffect, useCallback } from 'react';

export interface SwiftMarketData {
  price: number;
  priceLtc: number;
  marketCap: number;
  marketCapLtc: number;
  volume24h: number;
  liquidity: number;
  circulatingSupply: number;
  totalSupply: number;
  maxSupply: number | string | null;
  priceChange24h: number;
  priceChange24hLtc: number;
  priceChange7d: number;
  priceChange30d: number;
  ath: number;
  athChangePercentage: number;
  atl: number;
  atlChangePercentage: number;
  marketCapRank: number;
  high24h: number;
  low24h: number;
  sparkline: number[];
  lastUpdated: string;
}

export interface SwiftStats {
  holders: number | null;
  stakers: number | null;
  stakedAmount: number | null;
  interestRate: number;
  totalDeposits: number | null;
  totalSupplyOnChain: number | null;
  participationRate: number | null;
  annualizedInflation: number | null;
}

export interface SwiftData {
  market: SwiftMarketData | null;
  stats: SwiftStats;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const DEFAULT_STATS: SwiftStats = {
  holders: null,
  stakers: null,
  stakedAmount: null,
  interestRate: 3,
  totalDeposits: null,
  totalSupplyOnChain: null,
  participationRate: null,
  annualizedInflation: null,
};

// BNB Smart Chain mainnet
const RPC_URL = 'https://bsc-dataseed.bnbchain.org';
const TOKEN_ADDRESS = '0x5549Ed1E008fEd5D7F242C60b524509E74DDA5EC';
const PROTOCOL_LIQUIDITY = '0x186BA3E093e68679bAFe7C5E6944212953105649';

const RATE_FIXED_POINT = 1e25;
const TOKEN_DECIMALS = 1e18;

const SEL_CURRENT_ANNUAL_INTEREST_RATE = '0xead600d1';
const SEL_TOTAL_SUPPLY = '0x18160ddd';
const SEL_VIRTUAL_TOTAL_SUPPLY = '0x13aecab1';
const SEL_BALANCE_OF = '0x70a08231';
const SEL_STAKED_BALANCE_OF = '0x16765391';
const SEL_ACCRUED_INTEREST_OF = '0x97005268';

// GeckoTerminal configuration
const GECKO_API = 'https://api.geckoterminal.com/api/v2';
const GECKO_NETWORK = 'bsc';

const SWIFT_USDT_POOL =
  '0x4743b91c256281acf8418bfc40cbfd8da89d9e02a9a2f691a71596a09203a3bb';
const SWIFT_LTC_POOL =
  '0xbd2c5ee2b2057e25fc5e585f7b0aafcf9d5972c150eafea0a5cccf54ef263ca2';

const APPROVED_POOLS = [
  //PancakeSwap
  SWIFT_USDT_POOL,
  '0x34870e037b6ad0df305ee6dd4fa79a7cab85a0350c57f642be2e58b0bbda4743',
  '0x3ab35066ef2bd9421d8cc683d3fe4cf20fa66dd09a9039b538bad05fca2cfcba',
  '0xc78d8f33c34fc9ee02671990ba075aa01c780caa372eb06afb98e73d9a04e858',
  '0x2688a8d56f5995a8275850150c1bc8cb537db5a4e0791667f7e2123688066533',
  //UniSwap
  SWIFT_LTC_POOL,
  '0x0045aa39d90d76420138cf67e531af79b29f533a3599ddcefb281795756455fa',
  '0x9df2de06aa0ac44af10bf5de455dab5d432138a9dda2ab53247fa7ff5408c4b1',
  '0x695e99de47905de1a0d8db7f3b756fc6024e1304314dbe07264e4e7c7a878edb',
];

// Hardcoded historical statistics
const ALL_TIME_HIGH = 0.011032;
const ALL_TIME_LOW = 0.00001721;
const MARKET_CAP_RANK = 5000;

// Cache configuration
const CACHE_KEY = 'swiftcash_market_data_v1';
const CACHE_TTL = 20 * 60 * 1000;
const RETRY_INTERVAL = 10 * 60 * 1000;

// Historical data configuration
const HISTORY_DAYS = 30;
const CHART_DAYS = 7;
const HOURLY_CANDLES = HISTORY_DAYS * 24;

interface CachedMarketData {
  timestamp: number;
  data: SwiftMarketData;
}

interface OnChainData {
  stats: Partial<SwiftStats>;
  circulatingSupply: number;
  virtualTotalSupply: number;
}

interface GeckoPool {
  id: string;
  attributes: {
    address?: string;
    base_token_price_usd?: string;
    quote_token_price_usd?: string;
    price_change_percentage?: {
      h24?: string;
    };
    volume_usd?: {
      h24?: string;
    };
    reserve_in_usd?: string;
  };
  relationships?: {
    base_token?: {
      data?: {
        id?: string;
      };
    };
    quote_token?: {
      data?: {
        id?: string;
      };
    };
  };
}

interface GeckoOHLCVResponse {
  data?: {
    attributes?: {
      ohlcv_list?: number[][];
    };
  };
}

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function fetchGeckoJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json;version=20230203',
    },
  });

  if (!res.ok) {
    if (res.status === 429) throw new Error('rate_limited');
    throw new Error('gecko_fetch_failed');
  }

  return res.json();
}

function getCachedMarketData(): CachedMarketData | null {
  try {
    const saved = localStorage.getItem(CACHE_KEY);
    if (!saved) return null;

    const parsed = JSON.parse(saved) as CachedMarketData;

    if (
      typeof parsed.timestamp !== 'number' ||
      !parsed.data ||
      typeof parsed.data.price !== 'number' ||
      !Array.isArray(parsed.data.sparkline)
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function saveCachedMarketData(
  data: SwiftMarketData,
  timestamp: number
): void {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ timestamp, data })
    );
  } catch {
    // Continue normally if localStorage is unavailable.
  }
}

function getPoolAddress(pool: GeckoPool): string {
  return (
    pool.attributes.address ??
    pool.id.split('_').slice(1).join('_')
  ).toLowerCase();
}

function getPoolTokenPrice(pool: GeckoPool): number {
  const tokenAddress = TOKEN_ADDRESS.toLowerCase();

  const baseTokenId =
    pool.relationships?.base_token?.data?.id?.toLowerCase() ?? '';

  const quoteTokenId =
    pool.relationships?.quote_token?.data?.id?.toLowerCase() ?? '';

  if (baseTokenId.endsWith(tokenAddress)) {
    return toNumber(pool.attributes.base_token_price_usd);
  }

  if (quoteTokenId.endsWith(tokenAddress)) {
    return toNumber(pool.attributes.quote_token_price_usd);
  }

  return 0;
}

function getPoolQuoteUsdPrice(pool: GeckoPool): number {
  const tokenAddress = TOKEN_ADDRESS.toLowerCase();

  const baseTokenId =
    pool.relationships?.base_token?.data?.id?.toLowerCase() ?? '';

  const quoteTokenId =
    pool.relationships?.quote_token?.data?.id?.toLowerCase() ?? '';

  if (baseTokenId.endsWith(tokenAddress)) {
    return toNumber(pool.attributes.quote_token_price_usd);
  }

  if (quoteTokenId.endsWith(tokenAddress)) {
    return toNumber(pool.attributes.base_token_price_usd);
  }

  return 0;
}

function getPoolOhlcvTokenParam(pool: GeckoPool): 'base' | 'quote' {
  const tokenAddress = TOKEN_ADDRESS.toLowerCase();
  const quoteTokenId =
    pool.relationships?.quote_token?.data?.id?.toLowerCase() ?? '';

  // In GeckoTerminal OHLCV, `token=quote` inverts the chart to quote-token terms.
  return quoteTokenId.endsWith(tokenAddress) ? 'quote' : 'base';
}

function parseSortedCandles(response: GeckoOHLCVResponse | null): number[][] {
  const rawCandles = response?.data?.attributes?.ohlcv_list ?? [];

  return rawCandles
    .filter(
      (candle) =>
        Array.isArray(candle) &&
        candle.length >= 6 &&
        candle.every((value) => Number.isFinite(value))
    )
    .sort((a, b) => a[0] - b[0]);
}

function calculatePriceChange(
  candles: number[][],
  currentPrice: number,
  hoursAgo: number
): number {
  const targetTimestamp =
    Math.floor(Date.now() / 1000) - hoursAgo * 3600;

  const previousCandle = [...candles]
    .reverse()
    .find((candle) => candle[0] <= targetTimestamp);

  // If insufficient history exists, use the earliest available candle.
  const referenceCandle = previousCandle || candles[0];

  if (!referenceCandle || referenceCandle[4] <= 0) {
    return 0;
  }

  return ((currentPrice / referenceCandle[4]) - 1) * 100;
}

async function fetchGeckoMarketData(): Promise<SwiftMarketData> {
  // Request 1: Fetch all the listed pools.
  const poolsUrl =
    `${GECKO_API}/networks/${GECKO_NETWORK}/pools/multi/` +
    APPROVED_POOLS.join(',') +
    '?include=base_token,quote_token';

  // Request 2: Fetch 30 days of hourly history from SWIFT/USDT.
  const candlesUrl =
    `${GECKO_API}/networks/${GECKO_NETWORK}/pools/` +
    `${SWIFT_USDT_POOL}/ohlcv/hour` +
    `?aggregate=1&limit=${HOURLY_CANDLES}` +
    `&currency=usd&token=base`;

  const [poolResponse, candleResponse] = await Promise.all([
    fetchGeckoJson<{ data?: GeckoPool[] }>(poolsUrl),
    fetchGeckoJson<GeckoOHLCVResponse>(candlesUrl),
  ]);

  const pools = poolResponse.data ?? [];

  // Ensure all configured pools were returned.
  for (const address of APPROVED_POOLS) {
    const found = pools.some(
      (pool) => getPoolAddress(pool) === address.toLowerCase()
    );

    if (!found) {
      throw new Error('approved_pool_missing');
    }
  }

  const referencePool = pools.find(
    (pool) =>
      getPoolAddress(pool) === SWIFT_USDT_POOL.toLowerCase()
  );

  if (!referencePool) {
    throw new Error('reference_pool_missing');
  }

  const ltcPool = pools.find(
    (pool) =>
      getPoolAddress(pool) === SWIFT_LTC_POOL.toLowerCase()
  );

  // Request 3 (non-fatal): Fetch hourly SWIFT/LTC candles in token terms for 24h ratio change.
  const ltcTokenParam = ltcPool ? getPoolOhlcvTokenParam(ltcPool) : 'quote';
  const ltcCandlesUrl =
    `${GECKO_API}/networks/${GECKO_NETWORK}/pools/` +
    `${SWIFT_LTC_POOL}/ohlcv/hour` +
    `?aggregate=1&limit=30&currency=token&token=${ltcTokenParam}`;

  const ltcCandleResponse = await fetchGeckoJson<GeckoOHLCVResponse>(
    ltcCandlesUrl
  ).catch(() => null);

  // Aggregate volume and liquidity across approved pools only.
  const volume24h = pools.reduce(
    (total, pool) =>
      total + toNumber(pool.attributes.volume_usd?.h24),
    0
  );

  const liquidity = pools.reduce(
    (total, pool) =>
      total + toNumber(pool.attributes.reserve_in_usd),
    0
  );

  // SWIFT/USDT is the sole price reference.
  const price = getPoolTokenPrice(referencePool);

  if (price <= 0) {
    throw new Error('invalid_reference_price');
  }

  const ltcUsdPrice = ltcPool ? getPoolQuoteUsdPrice(ltcPool) : 0;
  const priceLtc = ltcUsdPrice > 0 ? price / ltcUsdPrice : 0;

  // Candle format: [timestamp, open, high, low, close, volume].
  const candles = parseSortedCandles(candleResponse);

  if (candles.length === 0) {
    throw new Error('no_historical_data');
  }

  const now = Math.floor(Date.now() / 1000);
  const oneDayAgo = now - 24 * 3600;
  const sevenDaysAgo = now - CHART_DAYS * 24 * 3600;

  const last24Hours = candles.filter(
    (candle) => candle[0] >= oneDayAgo - 3600
  );

  const lastSevenDays = candles.filter(
    (candle) => candle[0] >= sevenDaysAgo
  );

  const high24h =
    last24Hours.length > 0
      ? Math.max(...last24Hours.map((candle) => candle[2]))
      : price;

  const low24h =
    last24Hours.length > 0
      ? Math.min(...last24Hours.map((candle) => candle[3]))
      : price;

  const sparkline = lastSevenDays.map(
    (candle) => candle[4]
  );

  const priceChange24h = calculatePriceChange(candles, price, 24);
  const ltcCandles = parseSortedCandles(ltcCandleResponse);
  const priceChange24hLtc =
    priceLtc > 0 && ltcCandles.length > 0
      ? calculatePriceChange(ltcCandles, priceLtc, 24)
      : 0;

  return {
    price,
    priceLtc,
    marketCap: 0,
    marketCapLtc: 0,
    volume24h,
    liquidity,
    circulatingSupply: 0,
    totalSupply: 0,
    maxSupply: '∞',

    priceChange24h,
    priceChange24hLtc,
    priceChange7d: calculatePriceChange(candles, price, 24 * 7),
    priceChange30d: calculatePriceChange(candles, price, 24 * 30),

    ath: ALL_TIME_HIGH,
    athChangePercentage:
      ((price / ALL_TIME_HIGH) - 1) * 100,

    atl: ALL_TIME_LOW,
    atlChangePercentage:
      ((price / ALL_TIME_LOW) - 1) * 100,

    marketCapRank: MARKET_CAP_RANK,
    high24h,
    low24h,
    sparkline,
    lastUpdated: new Date().toISOString(),
  };
}

async function ethCall(
  to: string,
  data: string
): Promise<string | null> {
  try {
    const res = await fetch(RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_call',
        params: [{ to, data }, 'latest'],
      }),
    });

    if (!res.ok) return null;

    const json = await res.json();

    if (
      json.error ||
      typeof json.result !== 'string' ||
      json.result === '0x'
    ) {
      return null;
    }

    return json.result;
  } catch {
    return null;
  }
}

function encodeAddressCalldata(
  selector: string,
  address: string
): string {
  return (
    selector +
    address.toLowerCase().replace(/^0x/, '').padStart(64, '0')
  );
}

function decodeUint(hex: string): number {
  return Number(BigInt(hex));
}

export async function fetchOnChainStats(): Promise<OnChainData | null> {
  const selfBalanceData = encodeAddressCalldata(
    SEL_BALANCE_OF,
    TOKEN_ADDRESS
  );
  const liquidityBalanceData = encodeAddressCalldata(
    SEL_BALANCE_OF,
    PROTOCOL_LIQUIDITY
  );
  const liquidityStakedData = encodeAddressCalldata(
    SEL_STAKED_BALANCE_OF,
    PROTOCOL_LIQUIDITY
  );
  const liquidityInterestData = encodeAddressCalldata(
    SEL_ACCRUED_INTEREST_OF,
    PROTOCOL_LIQUIDITY
  );

  const [
    rateHex,
    totalSupplyHex,
    virtualTotalSupplyHex,
    depositsHex,
    liquidityBalanceHex,
    liquidityStakedHex,
    liquidityInterestHex,
  ] = await Promise.all([
    ethCall(TOKEN_ADDRESS, SEL_CURRENT_ANNUAL_INTEREST_RATE),
    ethCall(TOKEN_ADDRESS, SEL_TOTAL_SUPPLY),
    ethCall(TOKEN_ADDRESS, SEL_VIRTUAL_TOTAL_SUPPLY),
    ethCall(TOKEN_ADDRESS, selfBalanceData),
    ethCall(TOKEN_ADDRESS, liquidityBalanceData),
    ethCall(TOKEN_ADDRESS, liquidityStakedData),
    ethCall(TOKEN_ADDRESS, liquidityInterestData),
  ]);

  if (
    rateHex === null ||
    totalSupplyHex === null ||
    virtualTotalSupplyHex === null ||
    depositsHex === null ||
    liquidityBalanceHex === null ||
    liquidityStakedHex === null ||
    liquidityInterestHex === null
  ) {
    return null;
  }

  const interestRate =
    decodeUint(rateHex) / RATE_FIXED_POINT;

  const rawTotalSupply =
    decodeUint(totalSupplyHex) / TOKEN_DECIMALS;

  const virtualTotalSupply =
    decodeUint(virtualTotalSupplyHex) / TOKEN_DECIMALS;

  const totalDeposits =
    decodeUint(depositsHex) / TOKEN_DECIMALS;

  const liquidityBalance =
    decodeUint(liquidityBalanceHex) / TOKEN_DECIMALS;

  const liquidityStaked =
    decodeUint(liquidityStakedHex) / TOKEN_DECIMALS;

  const liquidityInterest =
    decodeUint(liquidityInterestHex) / TOKEN_DECIMALS;

  const protocolLiquidityTotal =
    liquidityBalance + liquidityStaked + liquidityInterest;

  if (rawTotalSupply <= 0 || virtualTotalSupply <= 0) {
    return null;
  }

  const circulatingSupply = Math.max(
    0,
    virtualTotalSupply - protocolLiquidityTotal
  );

  const participationRate =
    (totalDeposits / virtualTotalSupply) * 100;

  const annualizedInflation =
    (participationRate / 100) * interestRate;

  return {
    circulatingSupply,
    virtualTotalSupply,
    stats: {
      interestRate,
      totalDeposits,
      totalSupplyOnChain: rawTotalSupply,
      participationRate,
      annualizedInflation,
    },
  };
}


export function useSwiftData(): SwiftData {
  const [market, setMarket] = useState<SwiftMarketData | null>(null);
  const [stats, setStats] = useState<SwiftStats>(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (forceRefresh = false): Promise<boolean> => {
    const cached = getCachedMarketData();

    const age = cached ? Date.now() - cached.timestamp : Infinity;

    const cacheIsFresh =
      !forceRefresh &&
      cached !== null &&
      age >= 0 &&
      age < CACHE_TTL;

    let marketData: SwiftMarketData | null = null;
    let cacheTimestamp = Date.now();
    let success = false;

    if (cacheIsFresh && cached) {
      marketData = cached.data;
      cacheTimestamp = cached.timestamp;

      setMarket(marketData);
      setLoading(false);
      setError(null);
      success = true;
    } else {
      if (cached) {
        marketData = cached.data;
        cacheTimestamp = cached.timestamp;
        setMarket(marketData);
      } else {
        setLoading(true);
      }

      setError(null);

      try {
        marketData = await fetchGeckoMarketData();
        cacheTimestamp = Date.now();

        setMarket(marketData);
        saveCachedMarketData(marketData, cacheTimestamp);
        success = true;
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'unknown';

        if (cached) {
          setMarket(cached.data);
        }

        if (msg === 'rate_limited') {
          setError(
            'Live data temporarily unavailable due to API rate limits. Please try again later.'
          );
        } else {
          setError(
            'Unable to fetch live market data. Please try again later.'
          );
        }
      } finally {
        setLoading(false);
      }
    }

    // Fetch contract data independently of the market-data cache.
    const onChain = await fetchOnChainStats();

    if (onChain) {
      setStats((prev) => ({ ...prev, ...onChain.stats }));

      if (marketData) {
        const updatedMarket: SwiftMarketData = {
          ...marketData,
          circulatingSupply: onChain.circulatingSupply,
          totalSupply: onChain.virtualTotalSupply,
          marketCap:
            marketData.price * onChain.circulatingSupply,
          marketCapLtc:
            marketData.priceLtc * onChain.circulatingSupply,
          maxSupply: '∞',
        };

        setMarket(updatedMarket);
        saveCachedMarketData(updatedMarket, cacheTimestamp);
      }
    }

    return success;
  }, []);
  
  useEffect(() => {
    let mounted = true;
    let timer: number | undefined;

    function scheduleCheck(delay: number) {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }

      timer = window.setTimeout(
        checkCacheAndRefresh,
        delay
      );
    }

    async function checkCacheAndRefresh() {
      if (!mounted) return;

      const cached = getCachedMarketData();

      const age = cached
        ? Date.now() - cached.timestamp
        : Infinity;

      // Use cached data if it is still within the 10-minute TTL.
      if (cached && age >= 0 && age < CACHE_TTL) {
        await fetchData();

        if (!mounted) return;

        scheduleCheck(CACHE_TTL - age);
        return;
      }

      // Keep cached data and retry later if offline.
      if (!navigator.onLine) {
        if (cached) {
          setMarket(cached.data);
        } else {
          setError('Unable to fetch live market data. Please try again later.');
        }

        setLoading(false);
        scheduleCheck(RETRY_INTERVAL);
        return;
      }

      const success = await fetchData();

      if (!mounted) return;

      scheduleCheck(
        success ? CACHE_TTL : RETRY_INTERVAL
      );
    }

    function handleOnline() {
      checkCacheAndRefresh();
    }

    // Load cached data or fetch if expired.
    checkCacheAndRefresh();

    // Retry when connectivity returns.
    window.addEventListener('online', handleOnline);

    return () => {
      mounted = false;

      if (timer !== undefined) {
        window.clearTimeout(timer);
      }

      window.removeEventListener('online', handleOnline);
    };
  }, [fetchData]);

  return {
    market,
    stats,
    loading,
    error,
    refetch: () => {
      void fetchData(true);
    },
  };
}