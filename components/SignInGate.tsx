"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LogIn, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { SignInModal } from "./SignInModal";

interface SignInGateProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  signInPath?: string;
}

export function SignInGate({
  children,
  title = "Sign in to continue",
  description = "Use any email and password to try the demo. No real authentication required.",
  signInPath,
}: SignInGateProps) {
  const { user, isReady } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (isReady && !user && signInPath) {
      router.replace(signInPath);
    }
  }, [isReady, user, signInPath, router]);

  if (!isReady || (!user && signInPath)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-pulse text-slate-500">
          {!isReady ? "Loading..." : "Redirecting to sign in..."}
        </div>
      </div>
    );
  }

  if (user) {
    return <>{children}</>;
  }

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 mb-6 ring-1 ring-emerald-500/30">
            <Sparkles className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-100 mb-2">{title}</h1>
          <p className="text-slate-400 mb-8">{description}</p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
          >
            <LogIn className="h-5 w-5" />
            Sign in to continue
          </button>
        </motion.div>
      </div>

      <SignInModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => setModalOpen(false)}
      />
    </>
  );
}
