"use client";

import { useEffect, useRef, useState } from "react";
import { GitBranch, Star, AlertCircle } from "lucide-react";
import type { ComparisonResult } from "@/lib/gemini";
import PlatformBadge from "./PlatformBadge";
import { getPlatformMeta } from "@/lib/platforms";

function formatEta(mins: number): string {
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"}`;
  if (mins < 1440) {
    const h = Math.round(mins / 60);
    return `~${h} hr${h === 1 ? "" : "s"}`;
  }
  const days = Math.floor(mins / 1440);
  const hrs = Math.round((mins % 1440) / 60);
  return hrs > 0 ? `~${days}d ${hrs}h` : `~${days} day${days === 1 ? "" : "s"}`;
}

// Simple count-up animation for the hero price — no library, just rAF.
function useCountUp(target: number, durationMs = 500) {
  const [value, setValue] = useState(0);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    setValue(0);
    startRef.current = null;
    let raf: number;

    function step(timestamp: number) {
      if (startRef.current === null) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return value;
}

export default function ResultCard({ result }: { result: ComparisonResult }) {
  const platformEntries = Object.entries(result.platforms);
  const cheapestPlatform = platformEntries.reduce((a, b) =>
    a[1].total <= b[1].total ? a : b
  )[0];
  const winningColor = getPlatformMeta(cheapestPlatform).color;

  const [updatedLabel, setUpdatedLabel] = useState("just now");
  const animatedTotal = useCountUp(result.cheapestTotal);

  useEffect(() => {
    const generatedAt = Date.now();
    const interval = setInterval(() => {
      const seconds = Math.floor((Date.now() - generatedAt) / 1000);
      if (seconds < 5) setUpdatedLabel("just now");
      else if (seconds < 60) setUpdatedLabel(`${seconds}s ago`);
      else setUpdatedLabel(`${Math.floor(seconds / 60)}m ago`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fade-in w-full max-w-4xl mx-auto">
      <div
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: `${winningColor}30` }}
      >
        {/* Dominant summary header */}
        <div className="px-6 py-6 border-b border-gray-100">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-3">
            <div>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
                Cheapest Basket
              </p>
              <div className="flex items-baseline gap-3">
                <span className="text-5xl font-bold text-gray-900 tracking-tight tabular-nums">
                  ₹{animatedTotal}
                </span>
                <span className="text-sm font-semibold text-emerald-600 tabular-nums">
                  Save ₹{result.savings}
                </span>
              </div>
            </div>
            <div className="flex gap-6 text-right">
              <div>
                <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Delivery</p>
                <p className="text-sm font-semibold text-gray-900">
                  {formatEta(result.fastestEtaMinutes)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Items</p>
                <p className="text-sm font-semibold text-gray-900 tabular-nums">
                  {result.totalItems}
                </p>
              </div>
            </div>
          </div>

          {platformEntries.length > 1 ? (
            <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-1.5 w-fit">
              <GitBranch className="w-3.5 h-3.5" />
              Split across {platformEntries.length} apps — {platformEntries.length} separate checkouts
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-1.5 w-fit">
              Everything from one platform — single checkout
            </div>
          )}
        </div>

        {/* Grouped comparison list, platform-colored, with hover accent */}
        <div>
          {platformEntries.map(([platform, data]) => {
            const meta = getPlatformMeta(platform);
            const isBest = platform === cheapestPlatform;
            return (
              <div key={platform} style={{ borderLeftColor: meta.color }} className="border-l-4">
                <div
                  style={{ backgroundColor: `${meta.color}14` }}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div className="flex items-center gap-3">
                    <PlatformBadge platform={platform} />
                    <span className="text-xs text-gray-500">{formatEta(data.etaMinutes)}</span>
                    {isBest && (
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-semibold"
                        style={{ color: meta.color === "#F8CB46" ? "#8a6d00" : meta.color }}
                      >
                        <Star className="w-3 h-3 fill-current" /> Best value
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-semibold text-gray-900 tabular-nums">
                    ₹{data.total}
                  </span>
                </div>
                <div className="divide-y divide-gray-50">
                  {data.items.map((item, i) => (
                    <div
                      key={i}
                      className="group flex items-center justify-between px-5 py-3 relative transition-colors hover:bg-gray-50/80"
                    >
                      <span
                        className="absolute left-0 top-0 bottom-0 w-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ backgroundColor: meta.color }}
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {item.quantity} {item.unit}
                        </p>
                      </div>
                      <p className="text-sm font-medium text-gray-700 tabular-nums group-hover:text-gray-900 transition-colors">
                        ₹{item.price}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Substitutes */}
        {result.substitutes.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100">
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
              Substitutions
            </p>
            <ul className="space-y-1">
              {result.substitutes.map((s, i) => (
                <li key={i} className="text-xs text-gray-500">
                  <span className="text-gray-700">{s.original}</span>
                  <span className="mx-1.5 text-gray-300">→</span>
                  {s.substitute}
                  <span className="text-gray-400"> ({s.reason})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Unmatched items — explicit "not found" */}
        {result.unmatchedItems && result.unmatchedItems.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 bg-red-50/40">
            <p className="text-[11px] font-semibold text-red-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Not Found
            </p>
            <ul className="space-y-1">
              {result.unmatchedItems.map((item, i) => (
                <li key={i} className="text-xs text-red-500">
                  &ldquo;{item}&rdquo; — no match on any platform, and no available substitute.
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Trust footer */}
        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between">
          <span className="text-[11px] text-gray-400">Updated {updatedLabel}</span>
          <span className="text-[11px] text-gray-400">Estimates, not live checkout prices</span>
        </div>
      </div>

      <p className="mt-3 px-1 text-xs text-gray-400 leading-relaxed">{result.summary}</p>
    </div>
  );
}