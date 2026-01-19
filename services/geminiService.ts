import { GoogleGenAI, Type } from "@google/genai";
import { NewsArticle, MarketData, NewsSection } from "../types";

// Note: In a real app, strict error handling for API keys is essential.
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

const SEARCH_MODEL = 'gemini-3-flash-preview';

export const fetchMarketOverview = async (): Promise<MarketData> => {
  try {
    const response = await ai.models.generateContent({
      model: SEARCH_MODEL,
      contents: "What is the current value of IHSG (Indonesian Composite Index), USD to IDR exchange rate, and Antam Gold price today? Provide a very brief 1-sentence market sentiment summary.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ihsg: { type: Type.STRING, description: "Current IHSG value and percentage change if available" },
            usdIdr: { type: Type.STRING, description: "Current 1 USD to IDR value" },
            gold: { type: Type.STRING, description: "Current Antam gold price per gram" },
            summary: { type: Type.STRING, description: "1 sentence market sentiment" }
          },
          required: ["ihsg", "usdIdr", "gold", "summary"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as MarketData;
    }
    throw new Error("No data returned");
  } catch (error) {
    console.error("Failed to fetch market data:", error);
    return {
      ihsg: "Unavailable",
      usdIdr: "Unavailable",
      gold: "Unavailable",
      summary: "Market data service is currently offline."
    };
  }
};

export const fetchTopHeadlines = async (section: NewsSection = 'ALL'): Promise<NewsArticle[]> => {
  try {
    let topicFocus = "";
    
    switch (section) {
      case 'EKONOMI':
        topicFocus = "Focus ONLY on Economy, Macroeconomics, Fiscal Policy, Monetary Policy, Banking, and Inflation in Indonesia.";
        break;
      case 'KONSTRUKSI':
        topicFocus = "Focus ONLY on Construction sector, Infrastructure projects, State-owned construction companies (Karya), Property development, and Toll roads in Indonesia.";
        break;
      case 'TAMBANG':
        topicFocus = "Focus ONLY on Mining sector, Coal prices, Nickel downstreaming (hilirisasi), Gold, Energy commodities, and ESDM regulations in Indonesia.";
        break;
      case 'ALL':
      default:
        topicFocus = "Focus on a balanced mix of 1. Economy (Macro), 2. Construction (Infra/Property), and 3. Mining (Energy/Coal) in Indonesia.";
        break;
    }

    // Strict prompt to act as a Clipper/Aggregator from specific sites
    const prompt = `
      Act as a News Clipping Service. Search for the latest articles (past 24 hours) specifically from these domains: 
      "bisnis.com", "kompas.com", "mediaindonesia.com", "sindonews.com".
      
      ${topicFocus}

      Extract the 10 most relevant and recent stories found.
      Return a JSON list. For each item, you MUST provide:
      - 'headline': The EXACT headline used by the media.
      - 'sourceName': The name of the media (e.g. "Bisnis Indonesia", "Kompas", etc).
      - 'summary': A concise summary of the report (max 2 sentences).
      - 'category': One of "Ekonomi", "Konstruksi", "Tambang".
      - 'timestamp': How long ago it was published (e.g. "1 jam lalu").
      
      IMPORTANT: DO NOT invent image URLs. We prefer text-only display for speed unless an infographic is explicitly found in the metadata.
    `;

    const response = await ai.models.generateContent({
      model: SEARCH_MODEL,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              sourceName: { type: Type.STRING, description: "The media outlet name" },
              summary: { type: Type.STRING },
              category: { type: Type.STRING },
              timestamp: { type: Type.STRING }
            },
            required: ["headline", "sourceName", "summary", "category", "timestamp"]
          }
        }
      }
    });

    if (response.text) {
      const rawArticles = JSON.parse(response.text);
      // Removed decorative picsum images. 
      return rawArticles.map((art: any, index: number) => ({
        ...art,
        id: `clip-${section}-${index}-${Date.now()}`,
        // No imageUrl added here to ensure speed and no decorative fluff
      }));
    }
    return [];
  } catch (error) {
    console.error("Failed to fetch headlines:", error);
    return [];
  }
};

export const generateFullArticle = async (headline: string): Promise<{ content: string, sources: any[], infographicUrl?: string }> => {
  try {
    // Prompt updated to specifically hunt for data visualization
    const prompt = `
      Find the specific news article with the headline: "${headline}" from Indonesian media.
      
      1. Provide a detailed "Executive Summary" or "News Digest".
      2. CRITICAL: If the article contains an INFOGRAPHIC, DATA TABLE, or CHART image, try to extract its direct image URL. 
      3. If there is an infographic, describe the data inside it in detail within the text (in case the image doesn't load).
      4. If the image is just a generic photo of a building or person, ignore it. We only want DATA VISUALIZATION.
      
      Return the content in Markdown format.
      If you find a high-confidence URL for a data infographic, include it in the text as Markdown: ![Infographic](url).
    `;

    const response = await ai.models.generateContent({
      model: SEARCH_MODEL,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    // Attempt to extract markdown image if present
    const content = response.text || "Kliping berita tidak dapat dimuat.";
    const imageMatch = content.match(/!\[.*?\]\((.*?)\)/);
    const infographicUrl = imageMatch ? imageMatch[1] : undefined;

    return {
      content: content,
      sources: sources,
      infographicUrl
    };
  } catch (error) {
    return { content: "Gagal memuat detail kliping. Silakan coba lagi nanti.", sources: [] };
  }
};