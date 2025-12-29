
export interface PriceData {
  label: string;
  price: string;
  change: string;
  lastUpdate: string;
  unit: string;
}

export interface MarketState {
  usd: PriceData | null;
  gold18k: PriceData | null;
  coin: PriceData | null;
  lastFetchTime: number | null;
  sources: { title: string; uri: string }[];
  history: { time: string; usd: number; gold: number }[];
}

export interface ApiResponse {
  usd: { price: string; change: string };
  gold18k: { price: string; change: string };
  coin: { price: string; change: string };
}
