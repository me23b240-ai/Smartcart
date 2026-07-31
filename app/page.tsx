"use client";

import { useRef, useState } from "react";
import { ArrowRight, Loader2, X, Pencil } from "lucide-react";
import ResultCard from "@/components/ResultCard";
import Logo from "@/components/Logo";
import { getPlatformMeta } from "@/lib/platforms";
import type { ComparisonResult } from "@/lib/gemini";

const EXAMPLES = ["Milk, Bread, Eggs", "Rice, Dal, Oil", "Snacks, Drinks"];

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
    : "#6366f1";

  return (
    <div className="relative">
      {/* Base texture */}
      <div
        className="fixed inset-0 -z-20 bg-dot-grid"
        style={{
          maskImage: "radial-gradient(ellipse 70% 50% at 50% 0%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 50% at 50% 0%, black 20%, transparent 75%)",
        }}
      />
      <div className="fixed inset-0 -z-20 bg-grain" />

      {/* Asymmetric color wash — recolors toward the winning platform once a result exists */}
      <div
        className="fixed -z-10 w-[700px] h-[700px] rounded-full blur-[120px] transition-colors duration-700"
        style={{
          backgroundColor: winningColor,
          opacity: 0.06,
          top: "-120px",
          right: "-160px",
        }}
      />

      <main className="min-h-screen px-6 py-6 max-w-6xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={resetToLanding}
            className="flex items-center gap-2.5 hover:opacity-70 transition-opacity"
            aria-label="Back to home"
          >
            <Logo className="w-8 h-8 text-gray-900" />
            <span className="font-semibold text-gray-900 text-[17px] tracking-tight">
              SmartCart
            </span>
          </button>
          <span className="hidden sm:flex items-center gap-2 text-xs text-gray-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live prices across 4 apps
          </span>
        </div>

        {!hasResult && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <div className="lg:col-span-2 lg:pt-1">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 leading-tight">
                Smart Grocery, Smarter Savings
              </h1>
              <p className="mt-3 text-gray-500 text-sm leading-relaxed">
                Paste your list - we&apos;ll find the cheapest basket across four platforms in
                seconds.
              </p>
              <div className="mt-6 flex items-center gap-5 text-xs text-gray-400">
                <span>4 platforms</span>
                <span className="text-gray-200">/</span>
                <span>300+ products</span>
                <span className="text-gray-200">/</span>
                <span>Instant compare</span>
              </div>
            </div>

            <ShoppingListCard
              list={list}
              setList={setList}
              isLoading={isLoading}
              onCompare={handleCompare}
            />
          </div>
        )}

        {hasResult && (
          <div className="space-y-6">
            <div className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3">
              <p className="text-sm text-gray-500">
                <span className="text-gray-900 font-medium">
                  {list.split("\n").filter(Boolean).length} items
                </span>{" "}
                compared
              </p>
              <button
                onClick={() => setEditingList((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-accent transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                {editingList ? "Hide" : "Edit list"}
              </button>
            </div>

            {editingList && (
              <div className="fade-in">
                <ShoppingListCard
                  list={list}
                  setList={setList}
                  isLoading={isLoading}
                  onCompare={handleCompare}
                />
              </div>
            )}

            <ResultCard result={result!} />
          </div>
        )}

        {error && (
          <p className="mt-6 text-sm text-red-600 text-center max-w-md mx-auto">{error}</p>
        )}

        <p className="mt-14 text-center text-xs text-gray-300">
          Prices are illustrative estimates, not live platform prices.
        </p>
      </main>
    </div>
  );
}

function ShoppingListCard({
  list,
  setList,
  isLoading,
  onCompare,
}: {
  list: string;
  setList: (v: string) => void;
  isLoading: boolean;
  onCompare: () => void;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [btnOffset, setBtnOffset] = useState({ x: 0, y: 0 });

  // Subtle magnetic pull toward cursor — small, capped, resets on leave.
  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    setBtnOffset({ x: relX * 0.12, y: relY * 0.25 });
  }

  return (
    <div className="lg:col-span-3 rounded-2xl border border-gray-100 p-5 shadow-sm bg-white">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-gray-900">Your Shopping List</span>
        {list && (
          <button
            onClick={() => setList("")}
            className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 transition-colors"
          >
            Clear <X className="w-3 h-3" />
          </button>
        )}
      </div>
      <textarea
        value={list}
        onChange={(e) => setList(e.target.value)}
        placeholder={"Milk\nBread\nEggs\nRice\nCoffee\nSoap"}
        rows={5}
        className="w-full rounded-xl border border-gray-200 px-4 py-3 text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent font-mono resize-none transition-all"
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-gray-400 mr-0.5">Examples:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => setList(ex.split(", ").join("\n"))}
            className="text-xs text-gray-600 border border-gray-200 rounded-full px-3 py-1 hover:border-accent hover:text-accent transition-colors"
          >
            {ex}
          </button>
        ))}
      </div>
      <button
        ref={btnRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setBtnOffset({ x: 0, y: 0 })}
        onClick={onCompare}
        disabled={isLoading || !list.trim()}
        style={{ transform: `translate(${btnOffset.x}px, ${btnOffset.y}px)` }}
        className={`mt-4 w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-[background-color,color,transform] duration-150 ${
          isLoading || !list.trim()
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-accent text-white hover:bg-accent-dark active:scale-[0.99]"
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Comparing...
          </>
        ) : (
          <>
            Compare Basket <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
}