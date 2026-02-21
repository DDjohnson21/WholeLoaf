export function PricingTeaser() {
  return (
    <section id="pricing" className="py-24 px-6 bg-gray-50/50 scroll-mt-20">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center">
          Simple pricing
        </h2>
        <p className="mt-4 text-gray-600 text-center max-w-2xl mx-auto">
          Start free. Upgrade when you’re ready.
        </p>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl p-8 shadow-sm border-2 border-primary-200 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-primary-100 text-primary-700 text-xs font-semibold px-3 py-1 rounded-full">
              Beta
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Free</h3>
            <p className="mt-2 text-3xl font-bold text-primary-600">
              Free during beta
            </p>
            <p className="mt-4 text-gray-600 text-sm">
              Full access to the agent, research summaries, and basic features.
              No credit card required.
            </p>
            <a
              href="#waitlist"
              className="mt-6 inline-block w-full py-3 bg-primary-600 text-white rounded-xl font-medium text-center hover:bg-primary-700 transition-colors"
            >
              Join the waitlist
            </a>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">Pro</h3>
            <p className="mt-2 text-3xl font-bold text-gray-400">Coming later</p>
            <p className="mt-4 text-gray-600 text-sm">
              Advanced features, more brokers, and priority support. Pricing TBD.
            </p>
            <button
              disabled
              className="mt-6 w-full py-3 bg-gray-100 text-gray-400 rounded-xl font-medium cursor-not-allowed"
            >
              Coming soon
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
