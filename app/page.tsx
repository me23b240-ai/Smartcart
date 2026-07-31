"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import ResultCard from "@/components/ResultCard";
import Logo from "@/components/Logo";
import PreviewStack from "@/components/PreviewStack";
import { getPlatformMeta } from "@/lib/platforms";
import type { ComparisonResult } from "@/lib/gemini";
import PlatformStrip from "@/components/PlatformStrip";

const EXAMPLES = ["Milk, Bread, Eggs", "Rice, Dal, Oil"];

export default function Home() {
  const [list, setList] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editingList, setEditingList] = useState(true);

  async function handleCompare() {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ list }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data as ComparisonResult);
      setEditingList(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  function resetToLanding() {
    setResult(null);
    setError(null);
    setList("");
    setEditingList(true);
  }

  const hasResult = !!result;
  const winningColor = hasResult
    ? getPlatformMeta(
        Object.entries(result.platforms).reduce((a, b) => (a[1].total <= b[1].total ? a : b))[0]
      ).color
    : null;

  return (
    <div className="relative">
      <div className="fixed inset-0 -z-20 bg-grain" />

      {!hasResult && <div className="fixed inset-0 -z-10 hero-mesh" />}

      {hasResult && winningColor && (
        <div
          className="fixed inset-0 -z-10 result-mesh"
          style={{ ["--tint-color" as string]: winningColor }}
        />
      )}

      <main className="min-h-screen px-6 py-5 max-w-6xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <button onClick={resetToLanding} className="group flex items-center gap-2.5 text-gray-900">
            <span className="relative flex items-center justify-center w-8 h-8 rounded-lg transition-colors group-hover:bg-gray-100">
              <span className="absolute inset-0 rounded-lg bg-accent/0 group-hover:bg-accent/10 blur-md transition-colors" />
              <Logo className="w-7 h-7 relative z-10" />
            </span>
            <span className="font-semibold text-lg tracking-tight">SmartCart</span>
          </button>
          <span className="flex items-center gap-2 text-sm text-gray-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Live. 4 platforms
          </span>
        </div>

        {!hasResult && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-8 items-center">
            <div>
              <p className="text-sm font-semibold text-accent uppercase tracking-widest mb-2">
                Grocery price comparison
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-gray-900 leading-tight mb-3">
                Compare your grocery basket across four platforms
              </h1>
              <p className="text-gray-600 text-base leading-relaxed mb-5 max-w-md">
                Paste your list. We&apos;ll tell you exactly where to buy each item, how much
                you save, and how fast it arrives.
              </p>

              <textarea
                value={list}
                onChange={(e) => setList(e.target.value)}
                placeholder={"Milk\nBread\nEggs\nRice\nCoffee\nSoap"}
                rows={5}
                className="w-full rounded-xl border border-gray-200 px-4 py-3.5 text-base leading-relaxed text-gray-900 placeholder:text-gray-300 bg-white/90 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300 font-mono resize-none transition-all shadow-sm"
              />

              <div className="mt-3 flex items-center gap-2.5">
                <span className="text-sm text-gray-400">Try:</span>
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setList(ex.split(", ").join("\n"))}
                    className="text-sm text-gray-500 hover:text-gray-900 hover:-translate-y-px transition-all underline decoration-gray-200 underline-offset-4"
                  >
                    {ex}
                  </button>
                ))}
              </div>

              <button
                onClick={handleCompare}
                disabled={isLoading || !list.trim()}
                className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-base font-semibold transition-all duration-150 ${
                  isLoading || !list.trim()
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" /> Comparing...
                  </>
                ) : (
                  <>
                    Compare Basket <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>

            <div className="hidden lg:flex justify-center">
              <PreviewStack />
            </div>
          </div>
        )}

        {hasResult && (
          <div>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
              <p className="text-base text-gray-500">
                {list.split("\n").filter(Boolean).length} items compared
              </p>
              <button
                onClick={() => setEditingList((v) => !v)}
                className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
              >
                {editingList ? "Hide" : "Edit list"}
              </button>
            </div>

            {editingList && (
              <div className="collapse-in mb-6 overflow-hidden max-w-2xl">
                <textarea
                  value={list}
                  onChange={(e) => setList(e.target.value)}
                  rows={4}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-900 font-mono resize-none focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                />
                <button
                  onClick={handleCompare}
                  disabled={isLoading || !list.trim()}
                  className="mt-3 w-full rounded-lg bg-gray-900 text-white text-sm font-semibold py-2.5 hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 transition-all disabled:bg-gray-100 disabled:text-gray-400 disabled:shadow-none"
                >
                  {isLoading ? "Comparing..." : "Recompare"}
                </button>
              </div>
            )}

            <ResultCard result={result} />
          </div>
        )}

        {error && <p className="mt-6 text-base text-red-600 max-w-md">{error}</p>}
        <PlatformStrip />
      </main>
    </div>
  );
}