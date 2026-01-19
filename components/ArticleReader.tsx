import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { NewsArticle } from '../types';
import { generateFullArticle } from '../services/geminiService';
import { ArrowLeft, Share2, Printer, Loader2, ExternalLink, BarChart2 } from 'lucide-react';

interface ArticleReaderProps {
  article: NewsArticle;
  onBack: () => void;
}

const ArticleReader: React.FC<ArticleReaderProps> = ({ article, onBack }) => {
  const [loading, setLoading] = useState(true);
  const [fullContent, setFullContent] = useState<string>("");
  const [sources, setSources] = useState<any[]>([]);
  const [infographicUrl, setInfographicUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    let isMounted = true;
    const loadContent = async () => {
      const data = await generateFullArticle(article.headline);
      if (isMounted) {
        setFullContent(data.content);
        setSources(data.sources);
        setInfographicUrl(data.infographicUrl);
        setLoading(false);
      }
    };
    loadContent();
    return () => { isMounted = false; };
  }, [article]);

  return (
    <div className="bg-paper min-h-screen animate-in fade-in duration-300">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        {/* Navigation */}
        <button 
          onClick={onBack}
          className="group flex items-center gap-2 text-gray-600 hover:text-accent mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-sans font-bold text-sm tracking-widest uppercase">Kembali ke Indeks</span>
        </button>

        <article className="bg-white p-8 md:p-12 shadow-sm border border-gray-200">
          {/* Header */}
          <div className="mb-8 text-center border-b border-gray-200 pb-8">
            <div className="flex justify-center gap-2 mb-4">
              <span className="inline-block bg-accent text-white px-3 py-1 text-xs font-bold font-sans uppercase tracking-widest">
                {article.category}
              </span>
              <span className="inline-block bg-black text-white px-3 py-1 text-xs font-bold font-sans uppercase tracking-widest">
                {article.sourceName}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-serif font-black text-ink mb-6 leading-tight">
              {article.headline}
            </h1>
            <div className="flex justify-center items-center gap-6 text-gray-500 font-sans text-sm">
              <span>{article.timestamp}</span>
              <span>•</span>
              <span>Kliping Digital</span>
            </div>
          </div>

          {/* Infographic Section (Only if Real Data Viz Found) */}
          {!loading && infographicUrl ? (
             <div className="mb-10 bg-gray-50 border border-gray-200 p-2">
              <div className="flex items-center gap-2 text-accent font-sans font-bold uppercase text-xs mb-2 px-2">
                <BarChart2 className="w-4 h-4" />
                <span>Infografis Data Sumber</span>
              </div>
              <img 
                src={infographicUrl} 
                alt="Infographic Data" 
                className="w-full h-auto object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <p className="text-xs text-gray-500 mt-2 italic text-center font-serif">
                Visualisasi data dari sumber asli ({article.sourceName})
              </p>
            </div>
          ) : null}

          {/* Content */}
          <div className="font-body text-lg leading-relaxed text-gray-800 space-y-6 max-w-none text-justify">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="w-10 h-10 text-accent animate-spin" />
                <p className="font-sans text-gray-500 animate-pulse">Menghubungkan ke arsip {article.sourceName}...</p>
              </div>
            ) : (
              <div className="prose prose-lg prose-headings:font-serif prose-a:text-accent prose-blockquote:border-accent">
                 <ReactMarkdown>{fullContent}</ReactMarkdown>
              </div>
            )}
          </div>

          {/* Footer & Sources */}
          {!loading && (
            <div className="mt-12 pt-8 border-t-2 border-double border-gray-200">
              <div className="bg-yellow-50 p-4 border border-yellow-100 rounded text-sm font-sans">
                <h4 className="font-bold text-gray-700 mb-2 uppercase text-xs">Akses Sumber Asli:</h4>
                <p className="text-xs text-gray-500 mb-2">Untuk melihat tabel data lengkap atau infografis asli dengan resolusi tinggi, silakan kunjungi:</p>
                <ul className="space-y-2">
                  {sources.map((src, i) => (
                    <li key={i}>
                      <a href={src.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-700 hover:underline truncate font-bold">
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        {src.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};

export default ArticleReader;