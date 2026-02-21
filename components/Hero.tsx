"use client";

export function Hero() {
  return (
    <section className="pt-16 pb-24 px-6 max-w-6xl mx-auto">
      <div className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 tracking-tight">
          Get the whole loaf.
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-gray-600 leading-relaxed">
          wholeLoaf is a money management agent that researches crypto markets
          and helps automate your investing, 24/7.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="#waitlist"
            className="px-8 py-4 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors shadow-lg shadow-primary-200"
          >
            Join the waitlist
          </a>
          <a
            href="#how-it-works"
            className="px-8 py-4 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-primary-300 hover:text-primary-700 transition-colors"
          >
            See how it works
          </a>
        </div>
      </div>

      {/* Mock dashboard preview */}
      <div className="mt-16 mx-auto max-w-4xl">
        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <span className="ml-4 text-sm text-gray-500 font-medium">
              wholeLoaf Dashboard
            </span>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-primary-50 rounded-xl p-4 border border-primary-100">
              <div className="text-xs font-medium text-primary-600 uppercase tracking-wide">
                Portfolio
              </div>
              <div className="mt-2 text-2xl font-bold text-primary-700">
                $12,450
              </div>
              <div className="text-sm text-primary-600">+2.3% today</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Active Trades
              </div>
              <div className="mt-2 text-2xl font-bold text-gray-800">3</div>
              <div className="text-sm text-gray-500">Within limits</div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Research Today
              </div>
              <div className="mt-2 text-2xl font-bold text-gray-800">12</div>
              <div className="text-sm text-gray-500">Market scans</div>
            </div>
          </div>
          <div className="px-6 pb-6">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 h-24 flex items-center justify-center">
              <span className="text-gray-400 text-sm">
                Market research summary — Bitcoin, Ethereum, Solana
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
