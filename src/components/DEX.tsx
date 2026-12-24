
import {
  ChartCandlestick,
  Network,
  LayoutFreeform,
  Eraser,
  WalletMinimal,
  Share2,
  MonitorActivity,
  ArrowBigDownDash,
} from 'lucide-react';

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
  accent: string;
}

const FEATURES: Feature[] = [
  {
    icon: <Network size={28} />,
    title: 'Multi-Chain Support',
    description:
      'SwiftCash DEX is deployed across multiple EVMs(BNB, LitVM, Polygon, etc), giving users the flexibility to access decentralized trading on their preferred network.',
    accent: 'text-sky-400 bg-sky-500/10',
  },
  {
    icon: <LayoutFreeform size={28} />,
    title: '0% Maker Fees',
    description:
      'Place limit orders with 0% maker fees forever. Takers will only have to pay 0.1%, keeping execution friction low, particularly in tight market conditions.',
    accent: 'text-emerald-400 bg-emerald-500/10',
  },
  {
    icon: <Eraser size={28} />,
    title: 'Deflationary Economics',
    description:
      '100% of the DEX\'s revenue will buy and burn SWIFT. Every unit of revenue puts deflationary pressure on the SwiftCash supply, pushing its inflation down.',
    accent: 'text-orange-400 bg-orange-500/10',
  },
  {
    icon: <WalletMinimal size={28} />,
    title: 'Non-Custodial Trading',
    description:
      'Trade directly from your own wallet without depositing funds into a centralised exchange or surrendering custody. You retain full control of your assets.',
    accent: 'text-blue-400 bg-blue-500/10',
  },
  {
    icon: <Share2 size={28} />,
    title: 'Immutable Smart Contract',
    description:
      'SwiftCash DEX\'s smart contract has no privileged owner(s), administrator(s) or upgrade mechanism via proxies. No one can ever change the code or trading fees.',
    accent: 'text-indigo-400 bg-indigo-500/10',
  },
  {
    icon: <MonitorActivity size={28} />,
    title: 'Autonomous Desktop Apps',
    description:
      'Native apps for Windows, macOS and Linux provide independent access to the DEX\'s smart contract, without reliance on the SwiftCash website or domain.',
    accent: 'text-cyan-400 bg-cyan-500/10',
  },
];

export default function SwiftCashDEX() {
  return (
    <section
      id="dex"
      className="relative py-24"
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

        {/* CTA buttons */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 py-2">
          <a
            href="https://dex.swiftcash.cc"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-7 py-3.5 rounded-xl bg-sky-500 text-white font-semibold hover:bg-sky-400 transition-all duration-200 shadow-lg shadow-sky-500/25 hover:shadow-sky-400/40 hover:scale-105"
          >
            <ChartCandlestick size={18} className="group-hover:animate-candle-flicker" />
            Launch DEX
          </a>
          <a
            href="https://github.com/swiftcashproject/"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-7 py-3.5 rounded-xl bg-slate-100 text-slate-900 font-semibold hover:bg-white transition-all duration-200 shadow-lg shadow-white/10 hover:scale-105"
          >
            <ArrowBigDownDash size={18} className="fill-slate-900 group-hover:animate-download" />
            Download App
          </a>
        </div>
      </div>
    </section>
  );
}
