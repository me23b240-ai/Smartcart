import { GoogleGenerativeAI } from "@google/generative-ai";
import productsData from "@/data/products.json";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

interface PlatformPrice {
  price: number;
  deliveryMinutes: number;
  availability: boolean;
}

interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  tags: string[];
  substitutes: string[];
  platformPrices: Record<string, PlatformPrice>;
}

export interface ComparisonResult {
  cheapestTotal: number;
  savings: number;
  fastestEtaMinutes: number;
  allocation: Record<string, string[]>; // platform -> product names
  substitutes: { original: string; substitute: string; reason: string }[];
  summary: string;
}

const catalog = productsData as Product[];

/**
 * Cheap keyword pre-filter so we don't ship all 336 products to Gemini
 * on every request. Matches each line of the user's list against
 * product name / brand / tags / subcategory, case-insensitively.
 * This keeps token usage low and scales as the catalog grows.
 */
function preFilterCatalog(rawList: string): Product[] {
  const lines = rawList
    .split("\n")
    .map((l) => l.trim().toLowerCase())
    .filter(Boolean);

  const matched = new Set<Product>();

  for (const line of lines) {
    const words = line.split(/\s+/);
    for (const product of catalog) {
      const haystack = [
        product.name,
        product.brand,
        product.subcategory,
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();

      // Match if any meaningful word from the user's line appears in the product's searchable text
      const isMatch = words.some(
        (w) => w.length > 2 && haystack.includes(w)
      );
      if (isMatch) matched.add(product);
    }
  }

  // Also pull in substitutes of matched products, so Gemini has
  // real alternatives to offer if the exact item is unavailable everywhere.
  const withSubstitutes = new Set(matched);
  for (const product of matched) {
    for (const subId of product.substitutes) {
      const sub = catalog.find((p) => p.id === subId);
      if (sub) withSubstitutes.add(sub);
    }
  }

  return Array.from(withSubstitutes);
}

export async function getSmartCartComparison(
  rawList: string
): Promise<ComparisonResult> {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const candidates = preFilterCatalog(rawList);

  // Fallback: if pre-filter finds nothing (e.g. very unusual item names),
  // send a capped slice of the full catalog so Gemini still has something to work with.
  const productsForPrompt =
    candidates.length > 0 ? candidates : catalog.slice(0, 60);

  const prompt = `
You are a grocery price comparison assistant.

User's shopping list (free text, one item per line):
---
${rawList}
---

Candidate product catalog (each product has platform prices, delivery ETA in minutes, and availability):
${JSON.stringify(
  productsForPrompt.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    subcategory: p.subcategory,
    substitutes: p.substitutes,
    platformPrices: p.platformPrices,
  })),
  null,
  2
)}

Instructions:
1. For each line in the user's list, find the best-matching product(s) by name/brand/subcategory.
2. IMPORTANT: Only consider a platform for a product if that platform's "availability" is true. Never recommend buying from a platform where the item is unavailable.
3. Among available platforms for a matched product, pick the lowest "price". If two platforms are within ₹3 of each other, prefer the faster "deliveryMinutes".
4. If a user's item has NO available match on any platform, look at that product's "substitutes" IDs in the catalog and suggest the best available substitute instead. Add it to the "substitutes" array in your response with a short reason.
5. Compute "cheapestTotal" (sum of all chosen prices) and "savings" (difference vs. buying every matched item from the single platform that would be most expensive overall for this basket).
6. "fastestEtaMinutes" = the minimum deliveryMinutes among the platforms actually used in the allocation.
7. Group chosen product names by platform into "allocation" (keys: blinkit, zepto, instamart, amazon — use lowercase).
8. Write a short 2-3 sentence "summary" explaining the reasoning in plain, calm language (mention delivery speed vs price tradeoff, and mention substitutions if any were made).

Respond with ONLY valid JSON, no markdown fences, no preamble, in this exact shape:
{
  "cheapestTotal": number,
  "savings": number,
  "fastestEtaMinutes": number,
  "allocation": { "blinkit": ["Product Name"], "zepto": [], "instamart": [], "amazon": [] },
  "substitutes": [{ "original": "string", "substitute": "string", "reason": "string" }],
  "summary": "string"
}
`.trim();

  const result = await model.generateContent(prompt);
  const text = result.response.text().trim();
  const cleaned = text.replace(/^```json\s*|\s*```$/g, "");

  try {
    return JSON.parse(cleaned) as ComparisonResult;
  } catch (err) {
    throw new Error("Failed to parse Gemini response as JSON: " + text);
  }
}