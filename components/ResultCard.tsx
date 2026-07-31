"use client";

import { useEffect, useRef, useState } from "react";
import type { ComparisonResult } from "@/lib/gemini";
import { getPlatformMeta } from "@/lib/platforms";
import Image from "next/image";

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

function useCountUp(target: number, durationMs = 380) {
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
      const eased = 1 - Math.pow(1 - progress, 3);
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
    <div className="fade-in w-full max-w-3xl mx-auto">
      <div className="rounded-2xl border border-gray-100">
        {/* Priority 1–4: total, savings, delivery, split — one cluster, tight spacing */}
        <div className="px-7 py-7">
          <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-2">
            Cheapest Basket
          </p>
          <div className="flex items-baseline gap-3 mb-1">
            <span className="text-[44px] leading-none font-bold text-gray-900 tabular-nums">
              ₹{animatedTotal}
            </span>
            <span className="text-sm font-semibold text-emerald-600 tabular-nums">
              Save ₹{result.savings}
            </span>
          </div>
          <p className="text-sm text-gray-500 mt-3">
            {formatEta(result.fastestEtaMinutes)} delivery · {result.totalItems} items ·{" "}
            {platformEntries.length} platform{platformEntries.length !== 1 ? "s" : ""}
          </p>

          {/* Priority 5: tradeoff, plain text, no box */}
          <p className="text-sm text-amber-600 mt-2">
            {platformEntries.length > 1
              ? `Requires ${platformEntries.length} separate checkouts`
              : "Single checkout — everything from one platform"}
          </p>
        </div>

        <div className="border-t border-gray-100" />

        {/* Priority 6: item breakdown — signature connector rows */}
        <div className="px-7 py-6 space-y-7">
          {platformEntries.map(([platform, data]) => {
            const meta = getPlatformMeta(platform);
            const isBest = platform === cheapestPlatform;
            return (
              <div key={platform} className="flex gap-4">
                {/* Connector: logo anchors the line, items hang from it */}
                <div className="flex flex-col items-center pt-0.5">
                  {meta.logo && (
                    <span className="relative w-7 h-7 rounded-md overflow-hidden border border-gray-100 shrink-0 z-10">
                      <Image src={meta.logo} alt={meta.label} fill sizes="28px" className="object-cover" />
                    </span>
                  )}
                  <span
                    className="w-[2px] flex-1 mt-1.5 rounded-full"
                    style={{ backgroundColor: meta.color }}
                  />
                </div>

                <div className="flex-1 pb-1">
                  <div className="flex items-baseline justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">{meta.label}</span>
                      <span className="text-xs text-gray-400">{formatEta(data.etaMinutes)}</span>
                      {isBest && (
                        <span className="text-[11px] font-medium text-gray-400">best value</span>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-gray-900 tabular-nums">
                      ₹{data.total}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {data.items.map((item, i) => (
                      <div key={i} className="flex items-baseline justify-between">
                        <div>
                          <span className="text-sm text-gray-800">{item.name}</span>
                          <span className="text-xs text-gray-400 ml-2">
                            {item.quantity} {item.unit}
                          </span>
                        </div>
                        <span className="text-sm text-gray-600 tabular-nums">₹{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Substitutes + unmatched — quiet, secondary */}
        {(result.substitutes.length > 0 ||
          (result.unmatchedItems && result.unmatchedItems.length > 0)) && (
          <div className="border-t border-gray-100 px-7 py-5 space-y-3">
            {result.substitutes.length > 0 && (
              <div>
                <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mb-1.5">
                  Substitutions
                </p>
                {result.substitutes.map((s, i) => (
                  <p key={i} className="text-xs text-gray-500">
                    {s.original} → {s.substitute}{" "}
                    <span className="text-gray-400">({s.reason})</span>
                  </p>
                ))}
              </div>
            )}
            {result.unmatchedItems && result.unmatchedItems.length > 0 && (
              <div>
                <p className="text-[11px] font-medium text-red-400 uppercase tracking-widest mb-1.5">
                  Not found
                </p>
                {result.unmatchedItems.map((item, i) => (
                  <p key={i} className="text-xs text-red-500">
                    &ldquo;{item}&rdquo; — no match or substitute available
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Priority 7: trust — quiet, factual */}
        <div className="border-t border-gray-100 px-7 py-3.5 flex items-center justify-between">
          <span className="text-[11px] text-gray-400">
            Updated {updatedLabel} · Availability checked
          </span>
          <span className="text-[11px] text-gray-400">Estimates, not live checkout prices</span>
        </div>
      </div>

      {/* Priority 8: AI explanation — least dominant text on the page */}
      <p className="mt-3 px-1 text-xs text-gray-400 leading-relaxed">{result.summary}</p>
    </div>
  );
}