"use client";

import { useState, FormEvent } from "react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FinalCTA() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatus("idle");

    const trimmed = email.trim();
    if (!trimmed) {
      setErrorMsg("Please enter your email.");
      setStatus("error");
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setErrorMsg("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    try {
      const stored = JSON.parse(localStorage.getItem("wholeloaf_waitlist") || "[]");
      if (Array.isArray(stored) && !stored.includes(trimmed)) {
        stored.push(trimmed);
        localStorage.setItem("wholeloaf_waitlist", JSON.stringify(stored));
      } else if (!Array.isArray(stored)) {
        localStorage.setItem("wholeloaf_waitlist", JSON.stringify([trimmed]));
      }
      setEmail("");
      setStatus("success");
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  return (
    <section
      id="waitlist"
      className="py-24 px-6 bg-primary-50 scroll-mt-20 border-t border-primary-100"
    >
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
          Get the whole loaf.
        </h2>
        <p className="mt-4 text-gray-600">
          Join the waitlist for early access. No spam, ever.
        </p>
        <form onSubmit={handleSubmit} className="mt-10">
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
              disabled={status === "success"}
              aria-label="Email address"
            />
            <button
              type="submit"
              disabled={status === "success"}
              className="px-8 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors disabled:bg-primary-400 disabled:cursor-not-allowed"
            >
              {status === "success" ? "You&apos;re in!" : "Submit"}
            </button>
          </div>
          {status === "success" && (
            <p className="mt-4 text-primary-700 font-medium">
              Thanks! We&apos;ll be in touch soon.
            </p>
          )}
          {status === "error" && (
            <p className="mt-4 text-red-600 text-sm">{errorMsg}</p>
          )}
        </form>
      </div>
    </section>
  );
}
