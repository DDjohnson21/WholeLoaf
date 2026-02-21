"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Info, CheckCircle } from "lucide-react";

interface Toast {
  id: string;
  msg: string;
  type: "info" | "success";
}

interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="pointer-events-none fixed bottom-6 left-6 right-6 z-50 flex flex-col gap-2 sm:left-auto sm:right-6 sm:w-96">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="pointer-events-auto flex items-start gap-3 rounded-lg border border-slate-700/60 bg-slate-900/95 px-4 py-3 shadow-xl backdrop-blur-sm"
          >
            <div
              className={`mt-0.5 shrink-0 ${
                t.type === "success" ? "text-emerald-400" : "text-blue-400"
              }`}
            >
              {t.type === "success" ? (
                <CheckCircle className="h-5 w-5" />
              ) : (
                <Info className="h-5 w-5" />
              )}
            </div>
            <p className="flex-1 text-sm text-slate-200">{t.msg}</p>
            <button
              onClick={() => onDismiss(t.id)}
              className="shrink-0 rounded p-1 text-slate-500 hover:bg-slate-700 hover:text-slate-200"
            >
              ×
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
