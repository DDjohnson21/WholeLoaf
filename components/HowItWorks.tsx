import { Link2, Settings, Sparkles } from "lucide-react";

const steps = [
  {
    icon: Link2,
    title: "Connect",
    description:
      "Link your Robinhood Crypto account with read/write permissions. wholeLoaf uses OAuth — we never see your password.",
  },
  {
    icon: Settings,
    title: "Set risk rules",
    description:
      "Define your limits: max position size, per-trade caps, and risk tolerance. The agent cannot exceed these boundaries.",
  },
  {
    icon: Sparkles,
    title: "Agent researches and executes",
    description:
      "The agent scans markets 24/7, researches opportunities, and executes trades only when they fit your rules and goals.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6 scroll-mt-20">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center">
          How it works
        </h2>
        <p className="mt-4 text-gray-600 text-center max-w-2xl mx-auto">
          Three simple steps to let wholeLoaf work for you.
        </p>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, idx) => (
            <div
              key={step.title}
              className="relative bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="w-14 h-14 rounded-xl bg-primary-100 flex items-center justify-center">
                <step.icon className="w-7 h-7 text-primary-600" />
              </div>
              <span className="absolute top-6 right-6 text-3xl font-bold text-primary-100">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-xl font-semibold text-gray-900">
                {step.title}
              </h3>
              <p className="mt-3 text-gray-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
