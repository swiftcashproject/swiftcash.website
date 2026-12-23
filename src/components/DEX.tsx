
import {
  ChartCandlestick,
  Earth,
  LayoutFreeform,
  Eraser,
  Wallet,
  GraphStar,
  MonitorActivity,
} from 'lucide-react';

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  accent: string;
}

const FEATURES: Feature[] = [
  {
    icon: <Earth size={28} />,
    title: 'Multi-Chain Support',
    description:
      'SwiftCash DEX is deployed across multiple EVMs(BNB Chain, LitVM, Base, Polygon, etc), giving users the flexibility to access decentralized order book trading on their preferred network.',
    accent: 'text-sky-400 bg-sky-500/10',
  },
  {
    icon: <LayoutFreeform size={28} />,
    title: '0% Maker Fees',
    description:
      'Place limit orders with 0% maker fees forever. Takers will only pay 0.1% when executing against existing orders, keeping execution friction low, particularly in tight market conditions.',
    accent: 'text-emerald-400 bg-emerald-500/10',
  },
  {
    icon: <Eraser size={28} />,
    title: 'Deflationary Economics',
    description:
      '100% of the DEX revenue is used to buy and burn SWIFT. Every unit of revenue contributes to put deflationary pressure on the SwiftCash supply, potentially reducing its inflation to zero.',
    accent: 'text-orange-400 bg-orange-500/10',
  },
  {
    icon: <Wallet size={28} />,
    title: 'Non-Custodial Trading',
    description:
      'Trade directly from your own wallet without depositing funds into a centralised exchange or surrendering custody. You retain full control and ownership of your assets at all times.',
    accent: 'text-blue-400 bg-blue-500/10',
  },
  {
    icon: <GraphStar size={28} />,
    title: 'Ownerless Contracts',
    description:
      'Smart contracts have no privileged owner(s), administrator(s) or upgrade mechanism via proxies. The DAO can only change the revenue address or update the new market creation fee.',
    accent: 'text-indigo-400 bg-indigo-500/10',
  },
  {
    icon: <MonitorActivity size={28} />,
    title: 'Independent Desktop Apps',
    description:
      'Open-source native applications for Windows, macOS and Linux provide independent and seamless access to the DEX contracts without relying on the SwiftCash website or domain.',
    accent: 'text-cyan-400 bg-cyan-500/10',
  },
];

export default function SwiftCashDEX() {
  return (
    <section
      id="dex"
      className="relative py-24 bg-gradient-to-b from-slate-950 to-slate-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs font-medium mb-5">
            <ChartCandlestick size={15} className="animate-icon-bounce" />
            SwiftCash DEX
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            On-Chain Order Books
          </h2>

          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            SwiftCash DEX brings together the freedom of decentralized
            finance and the functionality of traditional order book
            exchanges. Its permissionless, non-custodial architecture
            allows anyone to create, manage and execute limit orders
            directly on-chain. With 0% maker fees, transparent markets
            and no centralized intermediaries, SwiftCash DEX offers an
            open trading experience where you remain in full control
            of your assets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, i) => (
            <div
              key={i}
              className="group p-7 rounded-2xl bg-slate-900/40 border border-slate-800/60 hover:border-slate-700 hover:bg-slate-900/70 transition-all duration-300 hover:scale-[1.02] animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div
                className={`inline-flex p-3.5 rounded-xl ${feature.accent} mb-5 transition-transform group-hover:scale-110`}
              >
                {feature.icon}
              </div>

              <h3 className="text-xl font-bold text-white mb-3">
                {feature.title}
              </h3>

              <p className="text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href="https://dex.swiftcash.cc"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-7 py-3.5 rounded-xl bg-sky-500 text-white font-semibold hover:bg-sky-400 transition-all duration-200 shadow-lg shadow-sky-500/25 hover:shadow-sky-400/40 hover:scale-105"
          >
            <ChartCandlestick size={18} className="group-hover:animate-candle-flicker" />
            Launch SwiftCash DEX
          </a>
        </div>
      </div>
    </section>
  );
}
