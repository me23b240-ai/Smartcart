"use client";

import { useState } from "react";
import ShoppingInput from "@/components/ShoppingInput";
import ResultCard from "@/components/ResultCard";
import type { ComparisonResult } from "@/lib/gemini";

export default function Home() {
  const [list, setList] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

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

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResult(data as ComparisonResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-6 py-20">
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-sm font-medium text-gray-500">SmartCart</p>

        <h1 className="mt-4 text-4xl sm:text-5xl font-semibold tracking-tight text-gray-900">
          Compare your grocery basket across four platforms in seconds
        </h1>

        <p className="mt-4 text-base text-gray-500">
          Paste your shopping list. We'll tell you where to buy each item,
          how much you save, and how fast it arrives.
        </p>
      </div>

      <div className="mt-12">
        <ShoppingInput
          value={list}
          onChange={setList}
          onSubmit={handleCompare}
          isLoading={isLoading}
        />
      </div>

      {error && (
        <p className="max-w-2xl mx-auto mt-6 text-sm text-red-600 text-center">
          {error}
        </p>
      )}

      {result && <ResultCard result={result} />}
    </main>
  );
}