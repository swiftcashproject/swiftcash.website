
import { useState, useEffect } from 'react';

export interface RatePoint {
  time: number; // unix seconds
  rate: number; // human-readable percent
}

const ENDPOINT =
  'https://api.goldsky.com/api/public/project_cmx6q83lig1bp01w2bx344sex/subgraphs/swiftcash-data/1.0.0/gn';

const CACHE_KEY = 'swiftcash_rate_history_v1';
const CACHE_DURATION = 20 * 60 * 1000;
const RETRY_INTERVAL = 10 * 60 * 1000;

const PAGE_SIZE = 1000;
const MAX_PAGES = 20;

interface RawEvent {
  previousRate: string;
  newRate: string;
  timestamp_: string;
}

interface CachedData {
  fetchedAt: number;
  points: RatePoint[];
  latestRate: number;
}

function toPercent(fixed: string): number {
  return (Number(BigInt(fixed)) / 1e27) * 100;
}

function getCache(): CachedData | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    return JSON.parse(cached) as CachedData;
  } catch {
    return null;
  }
}

function saveCache(data: CachedData): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Continue without caching if localStorage is unavailable.
  }
}

async function fetchPage(skip: number): Promise<RawEvent[]> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: `query {
        interestRateChangeds(first: ${PAGE_SIZE}, skip: ${skip}, orderBy: timestamp_, orderDirection: asc) {
          previousRate
          newRate
          timestamp_
        }
      }`,
    }),
  });

  if (!res.ok) throw new Error('request_failed');

  const json = await res.json();

  if (json.errors || !json.data) throw new Error('graphql_error');

  return json.data.interestRateChangeds as RawEvent[];
}

export function useRateHistory() {
  const [points, setPoints] = useState<RatePoint[] | null>(null);
  const [latestRate, setLatestRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let timer: number | undefined;

    function scheduleCheck(delay: number) {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }

      timer = window.setTimeout(checkCacheAndRefresh, delay);
    }

    async function checkCacheAndRefresh() {
      if (!mounted) return;

      const cached = getCache();

      if (cached) {
        setPoints(cached.points);
        setLatestRate(cached.latestRate);
        setLoading(false);
      }

      const age = cached
        ? Date.now() - cached.fetchedAt
        : Infinity;

      // Use cached data if it is still within the 10-minute TTL.
      if (cached && age >= 0 && age < CACHE_DURATION) {
        scheduleCheck(CACHE_DURATION - age);
        return;
      }

      // Keep cached data and retry later if offline.
      if (!navigator.onLine) {
        scheduleCheck(RETRY_INTERVAL);
        return;
      }

      try {
        const all: RawEvent[] = [];

        for (
          let skip = 0, pages = 0;
          pages < MAX_PAGES;
          skip += PAGE_SIZE, pages++
        ) {
          const batch = await fetchPage(skip);
          all.push(...batch);

          if (batch.length < PAGE_SIZE) break;
        }

        if (!mounted) return;

        if (all.length === 0) {
          throw new Error('no_data');
        }

        const series: RatePoint[] = [
          { time: 1795996800, rate: toPercent(all[0].previousRate) },
        ];

        for (const e of all) {
          series.push({
            time: Number(e.timestamp_),
            rate: toPercent(e.newRate),
          });
        }

        series.push({
          time: Math.floor(Date.now() / 1000),
          rate: series[series.length - 1].rate,
        });

        const data: CachedData = {
          fetchedAt: Date.now(),
          points: series,
          latestRate: series[series.length - 1].rate,
        };

        saveCache(data);

        setPoints(data.points);
        setLatestRate(data.latestRate);
        setError(null);

        scheduleCheck(CACHE_DURATION);
      } catch {
        if (!mounted) return;

        if (!cached) {
          setError('Unable to load interest rate history. Please try again later.');
        }

        scheduleCheck(RETRY_INTERVAL);
      } finally {
        if (mounted) setLoading(false);
      }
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
  }, []);

  return { points, latestRate, loading, error };
}
