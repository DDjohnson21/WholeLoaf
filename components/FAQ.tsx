"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const items = [
  {
    q: "Is this financial advice?",
    a: "No. wholeLoaf is a tool that executes trades based on your rules and research. We do not provide investment recommendations or financial advice. You are responsible for your own investment decisions.",
  },
  {
    q: "Do you support stocks?",
    a: "Not yet. wholeLoaf currently supports Robinhood Crypto only. Stock support is on our roadmap.",
  },
  {
    q: "What exchanges/brokers do you support?",
    a: "Robinhood Crypto only for now. We're evaluating additional brokers based on user demand and API availability.",
  },
  {
    q: "Can I control what it trades?",
    a: "Yes. You set max position sizes, per-trade limits, risk tolerance, and asset filters. The agent cannot trade outside these boundaries.",
  },
  {
    q: "How does the agent decide?",
    a: "The agent researches market data, news, and trends, then applies your risk rules. Every trade includes a plain-English explanation of the reasoning. You can review the full audit trail anytime.",
  },
  {
    q: "Can I pause or stop anytime?",
    a: "Yes. You can pause the agent or disconnect your account at any time. No lock-in, no hassle.",
  },
];

export function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 px-6 scroll-mt-20">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center">
          FAQ
        </h2>
        <p className="mt-4 text-gray-600 text-center">
          Common questions about wholeLoaf.
        </p>
        <div className="mt-12 space-y-3">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-gray-50/50 transition-colors"
              >
                <span className="font-semibold text-gray-900">{item.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-gray-500 shrink-0 transition-transform ${
                    openIdx === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-200 ${
                  openIdx === idx ? "max-h-96" : "max-h-0"
                }`}
              >
                <div className="px-6 pb-5 pt-0 text-gray-600 text-sm leading-relaxed border-t border-gray-50">
                  {item.a}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
