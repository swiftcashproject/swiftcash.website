import { useState, useEffect, useRef } from 'react';
import { Scale, Gauge, CalendarRange, ChartLine, Layers, ChartNoAxesColumn, ChartSpline, CircleCheck, History as HistoryIcon, TrendingUp, TrendingDown } from 'lucide-react';
import type { SwiftData } from '@/hooks/useSwiftData';
import { useCountUp } from '@/hooks/useCountUp';
import { useRateHistory } from '@/hooks/useRateHistory';
import RateHistoryChart from '@/components/RateHistoryChart';
import { formatSupply } from '@/utils/format';

interface TokenomicsProps {
  data: SwiftData;
}

export default function Tokenomics({ data }: TokenomicsProps) {
  const { totalDeposits, participationRate, annualizedInflation } = data.stats;
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { threshold: 0, rootMargin: '0px 0px -10% 0px' }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const rate = useCountUp(data.stats.interestRate, inView);
  const deposits = useCountUp(totalDeposits, inView);
  const participation = useCountUp(participationRate, inView);
  const inflation = useCountUp(annualizedInflation, inView);

  const {
    points: ratePoints,
    latestRate,
    loading: rateLoading,
    error: rateError
  } = useRateHistory();

  const rateTrendChange =
    latestRate !== null && ratePoints !== null && ratePoints.length > 1
      ? latestRate - ratePoints[ratePoints.length - 3].rate
      : null;

  const rateTrendUp = rateTrendChange !== null
    ? rateTrendChange >= 0
    : true;

  const ratePosition = Math.min(100, Math.max(0, ((rate - 1) / 9) * 100));

  return (
    <section ref={sectionRef} id="tokenomics" className="relative py-24 bg-slate-950 overflow-hidden">
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs font-medium mb-5">
            <ChartLine size={15} className="animate-icon-bounce" />
            Decentralized Interest Rates
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Stake-Driven Rate Decisions
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            SwiftCash puts monetary policy in the hands of its stakeholders. Like a decentralized bank, stakeholders collectively control the annual interest rate, adjusting it between 1% and 10%. Each stakeholder's influence is proportional to their stake, with rate hikes or rate cuts permitted once per calendar month.
          </p>
        </div>

        {/* Interest rate gauge */}
        <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/60 backdrop-blur-sm border border-slate-800/60 shadow-2xl">
          <div className="text-center mb-10">
            <div className="text-sm text-slate-500 uppercase tracking-wider mb-2">Current Annual Interest Rate</div>
            <div className="text-6xl sm:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-500">
              {rate.toFixed(2)}%
            </div>
            <div className="mt-2 text-center text-slate-400">
              Interest is minted and paid by the SwiftCash protocol{' '}
              <CircleCheck size={17} className="inline-block align-[-3px] text-emerald-400" />
            </div>
          </div>

          {/* Rate bar */}
          <div className="relative mb-6">
            <div className="h-4 rounded-full bg-gradient-to-r from-emerald-500 via-sky-500 to-amber-500 opacity-30" />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-sky-400 border-4 border-slate-900 shadow-lg shadow-sky-500/50 transition-all duration-1000 ease-out"
              style={{ left: `calc((100% - 16px) * ${ratePosition} / 100 - 4px)` }}
            />
          </div>
          <div className="flex justify-between text-sm text-slate-500">
            <span>1% Min</span>
            <span>10% Max</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 mb-10">
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <Layers size={22} className="text-sky-400 mb-3" />
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Total Deposits</div>
              <div className="text-2xl font-bold text-white">
                {totalDeposits === null ? '--' : `${formatSupply(deposits)} SWIFT`}
              </div>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <ChartNoAxesColumn size={22} className="text-emerald-400 mb-3" />
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Participation Rate</div>
              <div className="text-2xl font-bold text-white">
                {participationRate === null ? '--' : `${participation.toFixed(2)}%`}
              </div>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <ChartSpline size={22} className="text-amber-400 mb-3" />
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Annualized Inflation</div>
              <div className="text-2xl font-bold text-white">
                {annualizedInflation === null ? '--' : `${inflation.toFixed(2)}%`}
              </div>
            </div>
          </div>

          {/* Interest rate history */}
          <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-slate-950/60 border border-slate-800/60">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <HistoryIcon size={18} className="text-sky-400" />
                  Interest Rate History
                </h3>
                <p className="text-sm text-slate-500">On-chain rate adjustments by stakeholders</p>
              </div>

              {latestRate !== null && (
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-xs text-slate-500 uppercase tracking-wider mb-0.5">Latest Rate</div>
                    <div className="text-2xl font-bold text-white">{latestRate.toFixed(2)}%</div>
                  </div>

                  {rateTrendChange !== null && (
                    <div
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-semibold ${
                        rateTrendUp
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}
                    >
                      {rateTrendUp
                        ? <TrendingUp size={16} />
                        : <TrendingDown size={16} />}
                      {rateTrendChange >= 0 ? '+' : ''}{(rateTrendChange * 100).toFixed(2)} bps
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="relative h-[200px] md:h-[300px]">
              {rateLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-10 h-10 border-3 border-sky-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : ratePoints ? (
                <RateHistoryChart points={ratePoints} />
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                  {rateError ?? 'Rate history unavailable'}
                </div>
              )}
            </div>
          </div>

          {/* Rules */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <Scale size={22} className="text-teal-400 mb-3" />
              <h3 className="text-white font-semibold mb-1.5">Proportional Power</h3>
              <p className="text-sm text-slate-400">Each account's influence on the rate is proportional to their stake.</p>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <CalendarRange size={22} className="text-cyan-400 mb-3" />
              <h3 className="text-white font-semibold mb-1.5">Monthly Decisions</h3>
              <p className="text-sm text-slate-400">Each account can adjust the rate once per calendar month.</p>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <Gauge size={22} className="text-rose-400 mb-3" />
              <h3 className="text-white font-semibold mb-1.5">Monthly Cap: ±1%</h3>
              <p className="text-sm text-slate-400">Monthly rate changes are capped at 1% in either direction.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}