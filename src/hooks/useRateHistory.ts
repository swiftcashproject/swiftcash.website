import { useState, useEffect } from 'react';

export interface RatePoint {
  time: number; // unix seconds
  rate: number; // human-readable percent
}

const ENDPOINT =
  'https://api.goldsky.com/api/public/project_cmx6q83lig1bp01w2bx344sex/subgraphs/swiftcash-interest-rate/1.0.0/gn';
const PAGE_SIZE = 1000;
const MAX_PAGES = 20;

interface RawEvent {
  previousRate: string;
  newRate: string;
  timestamp_: string;
}

function toPercent(fixed: string): number {
  return (Number(BigInt(fixed)) / 1e27) * 100;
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
    let cancelled = false;

    (async () => {
      try {
        const all: RawEvent[] = [];
        for (let skip = 0, pages = 0; pages < MAX_PAGES; skip += PAGE_SIZE, pages++) {
          const batch = await fetchPage(skip);
          all.push(...batch);
          if (batch.length < PAGE_SIZE) break;
        }

        if (cancelled) return;
        if (all.length === 0) {
          setError('No interest rate history available yet.');
          return;
        }

        const series: RatePoint[] = [
          { time: 1795996800, rate: toPercent(all[0].previousRate) },
        ];
        for (const e of all) {
          series.push({ time: Number(e.timestamp_), rate: toPercent(e.newRate) });
        }
        series.push({ time: Math.floor(Date.now() / 1000), rate: series[series.length - 1].rate });

        setPoints(series);
        setLatestRate(series[series.length - 1].rate);
        setError(null);
      } catch {
        if (!cancelled) setError('Unable to load interest rate history. Please try again later.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return { points, latestRate, loading, error };
}
