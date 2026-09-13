"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Link2, Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  const canDeviceShare = typeof navigator !== "undefined" && "share" in navigator;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setOpen(true);
    }
  };

  const nativeShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href });
      } else {
        copy();
      }
    } catch {
      /* user cancelled */
    }
  };

  return (
    <div className="relative">
      <Button
        variant="glass"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        className="gap-2"
      >
        <Share2 className="h-4 w-4" />
        Share
      </Button>

      {open && (
        <>
          <button
            aria-hidden
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute left-0 z-50 mt-2 w-56 rounded-2xl border border-line bg-surface p-2 shadow-2xl shadow-black/50"
          >
            {copied ? (
              <button
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-sm font-medium text-emerald-400"
              >
                <Check className="h-4 w-4" />
                Link copied
              </button>
            ) : (
              <>
                {canDeviceShare && (
                  <button
                    onClick={nativeShare}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/5"
                  >
                    <Share2 className="h-4 w-4 text-brand" />
                    Share via device
                  </button>
                )}
                <button
                  onClick={copy}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-white/5"
                >
                  <Link2 className="h-4 w-4 text-brand" />
                  Copy link
                </button>
              </>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
}