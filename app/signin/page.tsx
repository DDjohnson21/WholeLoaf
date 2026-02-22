"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { LogIn, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { SignInModal } from "@/components/SignInModal";

const DEFAULT_REDIRECT = "/demo";

function getSafeRedirect(path: string | null): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return DEFAULT_REDIRECT;
  }

  return path;
}

function getSignInCopy(redirectTo: string) {
  if (redirectTo === "/live-ai-demo") {
    return {
      title: "Sign in to try the Live AI demo",
      description:
        "Use any email and password to access the live AI trading demo. No real authentication required.",
    };
  }

  if (redirectTo === "/demo") {
    return {
      title: "Sign in to try the demo",
      description:
        "Use any email and password to access the demo. No real authentication required.",
    };
  }

  return {
    title: "Sign in",
    description:
      "Use any email and password to continue. No real authentication required.",
  };
}

function SignInPageContent() {
  const { user, isReady } = useAuth();
  const [modalOpen, setModalOpen] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirect(searchParams.get("redirect"));
  const copy = getSignInCopy(redirectTo);

  useEffect(() => {
    if (isReady && user) {
      router.replace(redirectTo);
    }
  }, [isReady, user, redirectTo, router]);

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-pulse text-slate-500">Redirecting...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full text-center"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 mb-6 ring-1 ring-emerald-500/30">
          <Sparkles className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-semibold text-slate-100 mb-2">{copy.title}</h1>
        <p className="text-slate-400 mb-8">{copy.description}</p>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
        >
          <LogIn className="h-5 w-5" />
          Sign in to continue
        </button>
      </motion.div>

      <SignInModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          router.push("/");
        }}
        onSuccess={() => router.replace(redirectTo)}
      />
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
          <div className="animate-pulse text-slate-500">Loading...</div>
        </div>
      }
    >
      <SignInPageContent />
    </Suspense>
  );
}
