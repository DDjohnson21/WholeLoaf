import { Lock, Key, Sliders } from "lucide-react";

const principles = [
  {
    icon: Lock,
    title: "Least privilege",
    description:
      "wholeLoaf requests only the permissions it needs. We never access more than required for trading and research.",
  },
  {
    icon: Key,
    title: "Encrypted secrets",
    description:
      "API keys and connection tokens are encrypted at rest and in transit. We never store or log your passwords.",
  },
  {
    icon: Sliders,
    title: "User-controlled limits",
    description:
      "You set every boundary: max position size, exposure caps, and risk tolerance. The agent cannot exceed them.",
  },
];

export function SecurityTrust() {
  return (
    <section id="security" className="py-24 px-6 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center">
          Security & trust
        </h2>
        <p className="mt-4 text-gray-600 text-center max-w-2xl mx-auto">
          We take your money and data seriously. Here’s how we protect you.
        </p>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {principles.map((principle) => (
            <div
              key={principle.title}
              className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100"
            >
              <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                <principle.icon className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-gray-900">
                {principle.title}
              </h3>
              <p className="mt-2 text-gray-600 text-sm leading-relaxed">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-16 p-6 bg-amber-50 rounded-2xl border border-amber-100">
          <p className="text-amber-800 text-sm font-medium text-center">
            Not financial advice. Crypto is volatile. Past performance does not
            guarantee future results. Invest only what you can afford to lose.
          </p>
        </div>
      </div>
    </section>
  );
}
