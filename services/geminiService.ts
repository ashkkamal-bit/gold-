
import { GoogleGenAI } from "@google/genai";
import { ApiResponse } from "../types";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const executeFetch = async (): Promise<{ data: ApiResponse; sources: { title: string; uri: string }[] }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    TASK: Get the absolute LATEST prices from https://www.tgju.org/.
    Items to find:
    1. US Dollar (دلار) price in Toman.
    2. 18K Gold (طلای ۱۸ عیار) price per gram in Toman.
    3. Emami Coin (سکه امامی) price in Toman.
    
    Return ONLY a valid JSON object in this format:
    {
      "usd": { "price": "65000", "change": "+0.5%" },
      "gold18k": { "price": "3500000", "change": "-0.1%" },
      "coin": { "price": "42000000", "change": "0%" }
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      thinkingConfig: { thinkingBudget: 0 } // Disable thinking to reduce proxy timeout risks
    },
  });

  const text = response.text || "";
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map((chunk: any) => ({
      title: chunk.web?.title || "TGJU Source",
      uri: chunk.web?.uri || "https://www.tgju.org/"
    })) || [];

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const data = JSON.parse(jsonMatch[0]) as ApiResponse;
      // Basic validation of numeric strings
      if (data.usd?.price && data.gold18k?.price) {
        return { data, sources };
      }
    } catch (e) {
      console.error("JSON Parse error:", e);
    }
  }

  throw new Error("Invalid response format from AI");
};

export const fetchMarketPrices = async (retries = 3, backoff = 2000): Promise<{ data: ApiResponse; sources: { title: string; uri: string }[] }> => {
  try {
    return await executeFetch();
  } catch (error: any) {
    // If it's a 500 or proxy error and we have retries left
    if (retries > 0) {
      console.warn(`Fetch failed, retrying in ${backoff}ms... (${retries} attempts left)`, error);
      await delay(backoff);
      return fetchMarketPrices(retries - 1, backoff * 2);
    }
    throw error;
  }
};
