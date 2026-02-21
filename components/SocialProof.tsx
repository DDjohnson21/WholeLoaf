const audiences = ["Builders", "Students", "Busy professionals"];

export function SocialProof() {
  return (
    <section className="py-12 px-6 border-y border-gray-100 bg-gray-50/50">
      <div className="max-w-6xl mx-auto">
        <p className="text-center text-sm font-medium text-gray-500 mb-6">
          Built for
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {audiences.map((audience) => (
            <span
              key={audience}
              className="px-5 py-2.5 bg-white rounded-full text-gray-700 font-medium text-sm shadow-sm border border-gray-100"
            >
              {audience}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
