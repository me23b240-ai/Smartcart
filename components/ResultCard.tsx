import { Truck, Sparkles, CheckCircle2 } from "lucide-react";
import type { ComparisonResult } from "@/lib/gemini";

const PLATFORM_LABELS: Record<string, string> = {
  blinkit: "Blinkit",
  zepto: "Zepto",
  instamart: "Instamart",
  amazon: "Amazon",
};

export default function ResultCard({ result }: { result: ComparisonResult }) {
  const platformsWithItems = Object.entries(result.allocation).filter(
    ([, items]) => items.length > 0
  );

  return (
    <div className="fade-in w-full max-w-4xl mx-auto mt-16">
      <div className="border-t border-gray-200 pt-12">
        {/* Top summary numbers */}
        <div className="flex items-center gap-2 text-gray-900">
          <CheckCircle2 className="w-5 h-5 text-accent" />
          <span className="text-sm font-medium text-gray-500">
            Cheapest Basket
          </span>
        </div>
        <p className="mt-2 text-4xl font-semibold tracking-tight">
          ₹{result.cheapestTotal}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          Save ₹{result.savings} compared to a single platform
        </p>

        <div className="flex items-center gap-2 mt-6 text-sm text-gray-600">
          <Truck className="w-4 h-4" />
          Fastest delivery: {result.fastestEtaMinutes} minutes
        </div>

        {/* Platform breakdown */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8">
          {platformsWithItems.map(([platform, items]) => (
            <div key={platform} className="border border-gray-200 rounded-lg p-5">
              <h3 className="text-sm font-medium text-gray-900">
                Buy from {PLATFORM_LABELS[platform] ?? platform}
              </h3>
              <ul className="mt-3 space-y-1.5">
                {items.map((item) => (
                  <li key={item} className="text-sm text-gray-600">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Substitutes */}
        {result.substitutes.length > 0 && (
          <div className="mt-10">
            <h3 className="text-sm font-medium text-gray-900">
              Recommended Substitutions
            </h3>
            <ul className="mt-3 space-y-2">
              {result.substitutes.map((s, i) => (
                <li key={i} className="text-sm text-gray-600">
                  <span className="font-medium text-gray-900">
                    {s.original}
                  </span>{" "}
                  → {s.substitute}{" "}
                  <span className="text-gray-400">({s.reason})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* AI Summary */}
        <div className="mt-10 flex gap-2">
          <Sparkles className="w-4 h-4 text-accent mt-0.5 shrink-0" />
          <p className="text-sm text-gray-600 leading-relaxed">
            {result.summary}
          </p>
        </div>
      </div>
    </div>
  );
}