import React, { useState, useEffect } from 'react';
import PaperHeader from './components/PaperHeader';
import ArticleReader from './components/ArticleReader';
import { fetchTopHeadlines, fetchMarketOverview } from './services/geminiService';
import { NewsArticle, MarketData, ViewState, NewsSection } from './types';
import { Loader2, RefreshCw, FileText } from 'lucide-react';

export default function App() {
  const [viewState, setViewState] = useState<ViewState>(ViewState.HOME);
  const [currentSection, setCurrentSection] = useState<NewsSection>('ALL');
  
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);

  // Initial load
  useEffect(() => {
    const initMarketData = async () => {
      try {
        const data = await fetchMarketOverview();
        setMarketData(data);
      } catch (e) {
        console.error(e);
      }
    };
    initMarketData();
  }, []);

  // Fetch articles whenever section changes
  useEffect(() => {
    const loadArticles = async () => {
      setLoading(true);
      try {
        const fetchedArticles = await fetchTopHeadlines(currentSection);
        setArticles(fetchedArticles);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadArticles();
  }, [currentSection]);

  const handleSectionChange = (section: NewsSection) => {
    setCurrentSection(section);
    setViewState(ViewState.HOME);
    setSelectedArticle(null);
  };

  const handleArticleClick = (article: NewsArticle) => {
    setSelectedArticle(article);
    setViewState(ViewState.ARTICLE_READER);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    setViewState(ViewState.HOME);
    setSelectedArticle(null);
  };

  const handleRefresh = async () => {
      setLoading(true);
      try {
        const [fetchedArticles, fetchedMarket] = await Promise.all([
          fetchTopHeadlines(currentSection),
          fetchMarketOverview()
        ]);
        setArticles(fetchedArticles);
        setMarketData(fetchedMarket);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
  };

  if (viewState === ViewState.ARTICLE_READER && selectedArticle) {
    return <ArticleReader article={selectedArticle} onBack={handleBack} />;
  }

  return (
    <div className="min-h-screen bg-paper text-ink font-serif pb-20 selection:bg-accent/20">
      <div className="container mx-auto px-4 max-w-6xl">
        
        {/* Newspaper Header */}
        <PaperHeader 
          marketData={marketData} 
          currentSection={currentSection}
          onSectionChange={handleSectionChange}
        />

        {/* Content Area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-6">
            <Loader2 className="w-12 h-12 text-ink animate-spin" />
            <p className="font-sans text-gray-600 tracking-widest text-sm uppercase">
              Menyiapkan Halaman {currentSection === 'ALL' ? 'Utama' : currentSection}...
            </p>
          </div>
        ) : (
          <main className="bg-white paper-shadow p-6 md:p-10">
            {articles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-12">
                
                {/* Lead Story - Text Only, Big Headline */}
                <div className="md:col-span-2 lg:col-span-2 border-b md:border-b-0 md:border-r border-gray-200 pr-0 md:pr-8 pb-8 md:pb-0 cursor-pointer group"
                     onClick={() => handleArticleClick(articles[0])}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-bold font-sans uppercase bg-accent text-white px-2 py-0.5">
                      {articles[0].category}
                    </span>
                    <span className="text-xs font-bold font-sans uppercase text-gray-500">
                      {articles[0].sourceName}
                    </span>
                  </div>
                  <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4 group-hover:text-accent transition-colors">
                    {articles[0].headline}
                  </h2>
                  <p className="text-xl text-gray-700 font-body leading-relaxed mb-4">
                    {articles[0].summary}
                  </p>
                  <div className="text-xs font-sans font-bold text-gray-400 uppercase flex items-center gap-2">
                     <FileText className="w-4 h-4" />
                     <span>Baca Selengkapnya</span>
                     <span className="text-gray-300">•</span>
                     <span>{articles[0].timestamp}</span>
                  </div>
                </div>

                {/* Second Story */}
                <div className="cursor-pointer group" onClick={() => handleArticleClick(articles[1])}>
                   <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold font-sans uppercase text-accent border border-accent px-1.5 rounded-sm">
                      {articles[1].category}
                    </span>
                    <span className="text-xs font-bold font-sans uppercase text-gray-500">
                      {articles[1].sourceName}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold leading-tight mb-3 group-hover:underline decoration-2 underline-offset-4">
                    {articles[1].headline}
                  </h3>
                  <p className="text-sm text-gray-600 font-body leading-relaxed mb-2">
                    {articles[1].summary}
                  </p>
                  <p className="text-xs text-gray-400 font-sans">{articles[1].timestamp}</p>
                </div>

                {/* Remaining Stories List - Dense */}
                {articles.slice(2).map((article) => (
                   <div 
                    key={article.id} 
                    className="cursor-pointer group border-t border-gray-100 pt-6 first:border-t-0 first:pt-0"
                    onClick={() => handleArticleClick(article)}
                  >
                     <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold font-sans uppercase text-gray-500">
                        {article.sourceName}
                      </span>
                       <span className="text-[10px] font-bold font-sans uppercase text-accent">
                        {article.category}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold leading-snug mb-2 group-hover:text-accent transition-colors">
                      {article.headline}
                    </h4>
                    <p className="text-sm text-gray-600 font-body line-clamp-3 leading-relaxed">
                      {article.summary}
                    </p>
                     <p className="text-[10px] text-gray-400 font-sans mt-2 text-right">{article.timestamp}</p>
                  </div>
                ))}

              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-500 italic">Belum ada kliping berita untuk bagian ini.</p>
                <button 
                  onClick={handleRefresh} 
                  className="mt-4 text-accent hover:underline font-sans text-sm font-bold"
                >
                  Coba lagi
                </button>
              </div>
            )}
            
            <div className="mt-12 flex justify-center border-t border-gray-200 pt-8">
               <button 
                onClick={handleRefresh} 
                className="flex items-center gap-2 text-gray-500 hover:text-black transition-colors font-sans text-xs font-bold uppercase tracking-widest border border-gray-300 px-6 py-2 hover:bg-gray-50 rounded"
              >
                <RefreshCw className="w-4 h-4" /> Segarkan Halaman
              </button>
            </div>
          </main>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-gray-300 pt-8 pb-12 text-center">
          <h2 className="text-2xl font-black font-serif uppercase tracking-tight mb-4 text-gray-800">Kliping Bisnis AI</h2>
          <p className="font-body text-gray-500 italic text-sm max-w-2xl mx-auto mb-6">
            Layanan Kliping Digital Cepat.
            Hak cipta konten milik masing-masing penerbit (Bisnis Indonesia, Kompas, Media Indonesia, Sindo).
          </p>
        </footer>

      </div>
    </div>
  );
}