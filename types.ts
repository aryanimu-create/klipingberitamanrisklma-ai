export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  category: string;
  timestamp: string;
  sourceName: string; // e.g. "Bisnis Indonesia", "Kompas"
  imageUrl?: string;
  content?: string; // Full content generated on demand
  infographicUrl?: string;
  sources?: Array<{ title: string; uri: string }>;
}

export interface MarketData {
  ihsg: string;
  usdIdr: string;
  gold: string;
  summary: string;
}

export type NewsSection = 'ALL' | 'EKONOMI' | 'KONSTRUKSI' | 'TAMBANG';

export enum ViewState {
  HOME,
  ARTICLE_READER
}