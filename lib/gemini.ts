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
  subcategory: string;
  tags: string[];
  substitutes: string[];
  unit: string;
  quantity: number;
  platformPrices: Record<string, PlatformPrice>;
}

export interface AllocatedItem {
  name: string;
  price: number;
  quantity: number;
  unit: string;
}

export interface PlatformAllocation {
  total: number;
  etaMinutes: number;
  items: AllocatedItem[];
}

export interface ComparisonResult {
  cheapestTotal: number;
  savings: number;
  fastestEtaMinutes: number;
  totalItems: number;
  platforms: Record<string, PlatformAllocation>;
  substitutes: { original: string; substitute: string; reason: string }[];
  unmatchedItems: string[]; // items from the user's list with no match and no substitute anywhere
  summary: string;
}

const catalog = productsData as Product[];

function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function preFilterCatalog(rawList: string): Product[] {
  const lines = rawList
    .split("\n")
    .map((l) => l.trim().toLowerCase())
    .filter(Boolean);

  const matched = new Set<Product>();

  for (const line of lines) {
    const words = line.split(/\s+/);
    const lineNoSpace = normalize(line);

    for (const product of catalog) {
      const haystack = [
        product.name,
        product.brand,
        product.subcategory,
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();

      const haystackNoSpace = normalize(haystack);

      // Match 1: any individual word from the user's line appears in the haystack (handles "Red Bull")
      const wordMatch = words.some((w) => w.length > 2 && haystack.includes(w));

      // Match 2: the user's line with spaces stripped appears in the haystack with spaces stripped
      // (handles "Redbull" matching "Red Bull", or "TopRamen" matching "Top Ramen")
      const noSpaceMatch =
        lineNoSpace.length > 2 && haystackNoSpace.includes(lineNoSpace);

      if (wordMatch || noSpaceMatch) matched.add(product);
    }
  }

  const withSubstitutes = new Set(matched);
  for (const product of matched) {
    for (const subId of product.substitutes) {
      const sub = catalog.find((p) => p.id === subId);
      if (sub) withSubstitutes.add(sub);
    }
  }

  return Array.from(withSubstitutes);
}

export async function getSmartCartComparison(rawList: string): Promise<ComparisonResult> {
  const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });

  const candidates = preFilterCatalog(rawList);
  const productsForPrompt = candidates.length > 0 ? candidates : catalog.slice(0, 60);

  const prompt = `
You are a grocery price comparison assistant.

User's shopping list (free text, one item per line):
---
${rawList}
---

Candidate product catalog:
${JSON.stringify(
  productsForPrompt.map((p) => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    subcategory: p.subcategory,
    unit: p.unit,
    quantity: p.quantity,
    substitutes: p.substitutes,
    platformPrices: p.platformPrices,
  })),
  null,
  2
)}

Instructions:
1. For each line in the user's list, find the best-matching product by name/brand/subcategory.
2. Only consider a platform for a product if that platform's "availability" is true.
3. Among available platforms for a matched product, pick the lowest "price". If two platforms are within ₹3, prefer the faster "deliveryMinutes".
4. If NO available match exists anywhere for an item, use its "substitutes" IDs to find an available alternative, and record it in the "substitutes" array with a short reason.
5. Group the final allocation by platform. For EACH platform actually used, include: "total" (sum of that platform's item prices), "etaMinutes" (that platform's delivery time), and "items" (array of {name, price, quantity, unit} for the items bought there).
6. "cheapestTotal" = sum of all chosen prices across all platforms used.
7. "savings" = difference vs. buying the entire matched basket from the single most expensive relevant platform.
8. "fastestEtaMinutes" = the minimum etaMinutes among platforms actually used.
9. "totalItems" = count of distinct matched items across the whole basket.
10. If an item from the user's list has NO match in the catalog at all — not even a plausible substitute — do NOT invent one. Instead add the user's original text for that item (exactly as they typed it) to the "unmatchedItems" array.
11. "summary" = 2-3 plain, calm sentences explaining the reasoning (price vs speed tradeoff, mention substitutions if any, and briefly mention if any items couldn't be found).

Respond with ONLY valid JSON, no markdown fences, no preamble, in this exact shape:
{
  "cheapestTotal": number,
  "savings": number,
  "fastestEtaMinutes": number,
  "totalItems": number,
  "platforms": {
    "blinkit": { "total": number, "etaMinutes": number, "items": [{ "name": "string", "price": number, "quantity": number, "unit": "string" }] }
  },
  "substitutes": [{ "original": "string", "substitute": "string", "reason": "string" }],
  "summary": "string"
}
Only include platform keys that were actually used (omit empty ones entirely).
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