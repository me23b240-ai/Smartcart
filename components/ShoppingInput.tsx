"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import clsx from "clsx";

interface ShoppingInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export default function ShoppingInput({
  value,
  onChange,
  onSubmit,
  isLoading,
}: ShoppingInputProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={"Milk\nBread\nEggs\nRice\nCoffee\nSoap"}
        rows={7}
        className={clsx(
          "w-full rounded-lg border border-gray-200 px-4 py-3",
          "text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-400",
          "focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent",
          "font-mono resize-none transition-colors"
        )}
      />

      <button
        onClick={onSubmit}
        disabled={isLoading || !value.trim()}
        className={clsx(
          "mt-4 inline-flex items-center gap-2 rounded-md px-5 py-2.5",
          "text-sm font-medium transition-colors",
          isLoading || !value.trim()
            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
            : "bg-accent text-white hover:bg-blue-700"
        )}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Comparing...
          </>
        ) : (
          <>
            Compare Basket
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>

      <p className="mt-2 text-xs text-gray-400">
        Prices shown are illustrative estimates, not live platform prices.
      </p>
    </div>
  );
}