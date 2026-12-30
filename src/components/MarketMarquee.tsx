
import { useEffect, useState } from "react";

interface Coin {
    id: number;
    name: string;
    symbol: string;
    slug: string;
    quotes?: {
        symbol: string;
        price: number;
        percent_change_24h: number;
    }[];
}

interface CoinCache {
    timestamp: number;
    data: Coin[];
}

interface CmcResponse {
    status?: {
        error_code?: number | string;
        error_message?: string;
    };
    data?: Coin[];
}

const COINS = [
    1, 1027, 1839, 74, 2, 7186,
    131, 5370, 328, 52, 5426, 32196
];

const API_URL =
    `https://pro-api.coinmarketcap.com/public-api/v2/simple/price?id=${COINS.join(",")}&convert=USD&include_24h_change=true`;

const CACHE_KEY = "cmc_market_data_v1";
const CACHE_TTL = 20 * 60 * 1000;
const RETRY_INTERVAL = 10 * 60 * 1000;

// Prevent duplicate requests during React Strict Mode development checks.
let pendingRequest: Promise<Coin[]> | null = null;

function readCache(): CoinCache | null {
    try {
        const stored = localStorage.getItem(CACHE_KEY);

        if (!stored) return null;

        const cache = JSON.parse(stored) as CoinCache;

        if (
            typeof cache.timestamp !== "number" ||
            !Array.isArray(cache.data)
        ) {
            return null;
        }

        return cache;
    } catch {
        return null;
    }
}

function saveCache(data: Coin[]): void {
    try {
        const cache: CoinCache = {
            timestamp: Date.now(),
            data
        };

        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (error) {
        console.error("CoinMarketCap cache:", error);
    }
}

function fetchLatestCoins(): Promise<Coin[]> {
    if (!pendingRequest) {
        pendingRequest = (async () => {
            const response = await fetch(API_URL);
            const payload = await response.json() as CmcResponse;

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}: ${payload.status?.error_message || response.statusText}`
                );
            }

            if (String(payload.status?.error_code ?? "0") !== "0") {
                throw new Error(
                    `CMC ${payload.status?.error_code}: ${payload.status?.error_message}`
                );
            }

            if (!Array.isArray(payload.data)) {
                throw new Error("Unexpected CMC API response");
            }

            return COINS
                .map(id => payload.data!.find(
                    coin => Number(coin.id) === id
                ))
                .filter((coin): coin is Coin => Boolean(coin));
        })().finally(() => {
            pendingRequest = null;
        });
    }

    return pendingRequest;
}

function formatPrice(value: number): string {
    if (value >= 1) {
        return "$" + value.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    return "$" + value.toFixed(6);
}

export default function MarketMarquee() {
    const [coins, setCoins] = useState<Coin[]>([]);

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

            const cached = readCache();

            if (cached) {
                setCoins(cached.data);
            }

            const age = cached
                ? Date.now() - cached.timestamp
                : Infinity;

            // Use cached data if it is still within the five-minute TTL.
            if (cached && age >= 0 && age < CACHE_TTL) {
                scheduleCheck(CACHE_TTL - age);
                return;
            }

            // Keep cached data and retry later if offline.
            if (!navigator.onLine) {
                scheduleCheck(RETRY_INTERVAL);
                return;
            }

            try {
                const latestCoins = await fetchLatestCoins();

                if (!mounted) return;

                setCoins(latestCoins);
                saveCache(latestCoins);

                scheduleCheck(CACHE_TTL);
            } catch (error) {
                console.error("CoinMarketCap marquee:", error);
                scheduleCheck(RETRY_INTERVAL);
            }
        }

        function handleOnline() {
            checkCacheAndRefresh();
        }

        // Load cached data or fetch if expired.
        checkCacheAndRefresh();

        // Retry when connectivity returns, without listening for tab focus.
        window.addEventListener("online", handleOnline);

        return () => {
            mounted = false;

            if (timer !== undefined) {
                window.clearTimeout(timer);
            }

            window.removeEventListener("online", handleOnline);
        };
    }, []);

    function renderCoin(coin: Coin, index: number) {
        const quote =
            coin.quotes?.find(q => q.symbol === "USD") ||
            coin.quotes?.[0];

        if (!quote) return null;

        const change = Number(quote.percent_change_24h ?? 0);
        const changeClass = change >= 0 ? "positive" : "negative";
        const sign = change > 0 ? "+" : "";

        return (
            <a
                className="coin"
                href={`https://coinmarketcap.com/currencies/${coin.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                key={`${coin.id}-${index}`}
                tabIndex={index >= coins.length ? -1 : undefined}
            >
                <img
                    src={`https://s2.coinmarketcap.com/static/img/coins/64x64/${coin.id}.png`}
                    alt=""
                />

                <span className="details">
                    <span className="name">{coin.name}</span>
                    <span className="symbol">{coin.symbol}</span>
                </span>

                <span className="price-info">
                    <span className="price">
                        {formatPrice(Number(quote.price))}
                    </span>

                    <span className={`change ${changeClass}`}>
                        {sign}{change.toFixed(2)}%
                    </span>
                </span>
            </a>
        );
    }

    return (
        <>
            <style>{`
                #market-marquee {
                    background: #17171b;
                    overflow: hidden;
                    white-space: nowrap;
                    font-family: inherit;
                    width: 100%;
                }

                #market-marquee .track {
                    display: flex;
                    width: max-content;
                    animation: market-scroll 30s linear infinite;
                }

                #market-marquee:hover .track {
                    animation-play-state: paused;
                }

                #market-marquee .group {
                    display: flex;
                    align-items: stretch;
                    flex-shrink: 0;
                }

                #market-marquee a {
                    color: inherit;
                    text-decoration: none !important;
                }

                #market-marquee .coin {
                    box-sizing: border-box;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    width: 190px;
                    min-width: 190px;
                    padding: 10px 12px;
                    border-right: 1px solid #303036;
                }

                #market-marquee .coin img {
                    display: block;
                    width: 24px;
                    height: 24px;
                    min-width: 24px;
                    max-width: 24px;
                    flex-shrink: 0;
                    border-radius: 50%;
                    object-fit: cover;
                }

                #market-marquee .details,
                #market-marquee .price-info {
                    display: flex;
                    flex-direction: column;
                    line-height: 1.35;
                }

                #market-marquee .details {
                    flex: 0 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    margin-right: auto;
                    text-align: left;
                    align-items: flex-start;
                }

                #market-marquee .name {
                    font-size: 12px;
                    font-weight: 600;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                #market-marquee .symbol {
                    font-size: 10px;
                    color: #999;
                }

                #market-marquee .price-info {
                    flex-shrink: 0;
                    text-align: right;
                    margin-left: 8px;
                }

                #market-marquee .price {
                    font-size: 12px;
                    font-weight: 600;
                }

                #market-marquee .change {
                    font-size: 10px;
                }

                #market-marquee .positive {
                    color: #16c784;
                }

                #market-marquee .negative {
                    color: #ea3943;
                }

                @keyframes market-scroll {
                    from { transform: translateX(0); }
                    to { transform: translateX(-50%); }
                }
            `}</style>

            <div id="market-marquee">
                {coins.length > 0 && (
                    <div className="track">
                        <div className="group">
                            {coins.map((coin, index) =>
                                renderCoin(coin, index)
                            )}
                        </div>

                        <div className="group" aria-hidden="true">
                            {coins.map((coin, index) =>
                                renderCoin(coin, index + coins.length)
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
