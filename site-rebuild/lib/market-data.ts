import "server-only";
import { addMinutes, isAfter } from "date-fns";
import { prisma } from "@/lib/prisma";
import { MARKET_CACHE_MINUTES } from "@/lib/tiers";

type AlphaVantageResponse = {
  "Global Quote"?: {
    "05. price"?: string;
  };
  Note?: string;
  Information?: string;
};

export async function getLiveQuote(symbol: string) {
  const normalizedSymbol = symbol.trim().toUpperCase();
  const cached = await prisma.marketQuoteCache.findUnique({
    where: { symbol: normalizedSymbol }
  });

  if (cached && isAfter(addMinutes(cached.fetchedAt, MARKET_CACHE_MINUTES), new Date())) {
    return {
      symbol: normalizedSymbol,
      price: Number(cached.price),
      currency: cached.currency,
      fetchedAt: cached.fetchedAt,
      stale: false
    };
  }

  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

  if (!apiKey) {
    if (!cached) {
      throw new Error("ALPHA_VANTAGE_API_KEY is missing.");
    }

    return {
      symbol: normalizedSymbol,
      price: Number(cached.price),
      currency: cached.currency,
      fetchedAt: cached.fetchedAt,
      stale: true
    };
  }

  try {
    const response = await fetch(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(normalizedSymbol)}&apikey=${apiKey}`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error(`Quote fetch failed with ${response.status}`);
    }

    const payload = (await response.json()) as AlphaVantageResponse;
    const rawPrice = payload["Global Quote"]?.["05. price"];
    const price = rawPrice ? Number(rawPrice) : Number.NaN;

    if (!Number.isFinite(price)) {
      throw new Error(payload.Note || payload.Information || "Alpha Vantage returned no price.");
    }

    const quote = await prisma.marketQuoteCache.upsert({
      where: { symbol: normalizedSymbol },
      update: {
        price,
        fetchedAt: new Date(),
        rawPayload: JSON.stringify(payload)
      },
      create: {
        symbol: normalizedSymbol,
        price,
        fetchedAt: new Date(),
        rawPayload: JSON.stringify(payload)
      }
    });

    return {
      symbol: normalizedSymbol,
      price: Number(quote.price),
      currency: quote.currency,
      fetchedAt: quote.fetchedAt,
      stale: false
    };
  } catch (error) {
    if (cached) {
      return {
        symbol: normalizedSymbol,
        price: Number(cached.price),
        currency: cached.currency,
        fetchedAt: cached.fetchedAt,
        stale: true
      };
    }

    throw error;
  }
}
