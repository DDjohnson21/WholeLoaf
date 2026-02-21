export function Footer() {
  return (
    <footer className="py-12 px-6 border-t border-gray-200 bg-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-gray-500 text-sm">
          © {new Date().getFullYear()} wholeLoaf. All rights reserved.
        </div>
        <div className="flex gap-8">
          <a
            href="#"
            className="text-gray-500 hover:text-primary-600 text-sm transition-colors"
          >
            Terms
          </a>
          <a
            href="#"
            className="text-gray-500 hover:text-primary-600 text-sm transition-colors"
          >
            Privacy
          </a>
          <a
            href="#"
            className="text-gray-500 hover:text-primary-600 text-sm transition-colors"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}
