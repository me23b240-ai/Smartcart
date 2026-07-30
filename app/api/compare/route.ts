import { NextRequest, NextResponse } from "next/server";
import { getSmartCartComparison } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { list } = await req.json();

    if (!list || typeof list !== "string" || !list.trim()) {
      return NextResponse.json(
        { error: "Shopping list is empty." },
        { status: 400 }
      );
    }

    const result = await getSmartCartComparison(list);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Compare API error:", error);
    return NextResponse.json(
      { error: "Something went wrong while comparing your basket." },
      { status: 500 }
    );
  }
}