"use client";

import Link from "next/link";
import { LogIn, LogOut, User } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

const navLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#security", label: "Security" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const { user, isReady, signOut } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-semibold text-primary-700">
            wholeLoaf
          </a>
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-gray-600 hover:text-primary-600 transition-colors text-sm font-medium"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-4">
            {isReady && (
              user ? (
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-sm text-gray-600">
                    <User className="h-4 w-4" />
                    {user.email}
                  </span>
                  <button
                    onClick={signOut}
                    className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-primary-600 font-medium transition-colors"
                    aria-label="Sign out"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  href="/signin"
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium text-sm hover:bg-primary-700 transition-colors shadow-sm"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in
                </Link>
              )
            )}
            <a
              href="#waitlist"
              className="px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium text-sm hover:bg-primary-700 transition-colors shadow-sm"
            >
              Join the waitlist
            </a>
          </div>
        </div>
      </nav>
  );
}
