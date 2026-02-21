import {
  BarChart3,
  Shield,
  FileText,
  Bell,
  TestTube,
  History,
} from "lucide-react";

const features = [
  {
    icon: BarChart3,
    title: "24/7 market research summaries",
    description:
      "Get daily digests of crypto market movements, opportunities, and context — without watching charts all day.",
  },
  {
    icon: Shield,
    title: "Risk controls and position sizing",
    description:
      "Set hard limits on position size, exposure, and per-trade amounts. The agent cannot override your rules.",
  },
  {
    icon: FileText,
    title: "Clear “Why this trade” explanations",
    description:
      "Every trade comes with a plain-English summary of the research and reasoning behind the decision.",
  },
  {
    icon: Bell,
    title: "Automated monitoring and alerts",
    description:
      "Stay informed with alerts for significant moves, limit breaches, or agent actions — on your schedule.",
  },
  {
    icon: TestTube,
    title: "Paper-trading mode (coming soon)",
    description:
      "Test the agent with fake funds before risking real money. Full simulation with live market data.",
  },
  {
    icon: History,
    title: "Audit trail of every decision",
    description:
      "A complete log of every trade, research run, and reasoning step. Export and review anytime.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 px-6 bg-gray-50/50 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center">
          Features
        </h2>
        <p className="mt-4 text-gray-600 text-center max-w-2xl mx-auto">
          Built for clarity and control. Robinhood Crypto only for now.
        </p>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                <feature.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-gray-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-gray-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
