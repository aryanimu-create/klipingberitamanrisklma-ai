import React from 'react';
import { Search, Menu } from 'lucide-react';
import { MarketData, NewsSection } from '../types';

interface PaperHeaderProps {
  marketData: MarketData | null;
  currentSection: NewsSection;
  onSectionChange: (section: NewsSection) => void;
}

const PaperHeader: React.FC<PaperHeaderProps> = ({ marketData, currentSection, onSectionChange }) => {
  const date = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const navItems: { label: string; value: NewsSection }[] = [
    { label: "Utama", value: 'ALL' },
    { label: "Ekonomi & Makro", value: 'EKONOMI' },
    { label: "Konstruksi & Properti", value: 'KONSTRUKSI' },
    { label: "Pertambangan & Energi", value: 'TAMBANG' },
  ];

  return (
    <header className="mb-6 font-serif text-ink bg-paper">
      {/* Top Utility Bar */}
      <div className="flex justify-between items-center py-2 border-b border-gray-300 text-xs uppercase tracking-widest font-sans text-gray-600 px-4 md:px-0">
        <div className="flex gap-4">
          <span>Edisi Digital</span>
          <span className="hidden md:inline">{date}</span>
        </div>
        <div className="flex gap-4 items-center">
          <span className="hover:text-accent cursor-pointer">Langganan</span>
          <span className="hover:text-accent cursor-pointer">Login</span>
        </div>
      </div>

      {/* Main Masthead */}
      <div className="flex flex-col md:flex-row justify-between items-center md:items-end py-6 px-4 md:px-0 gap-4 md:gap-0">
        <div className="flex-1 flex items-center gap-4 self-start md:self-auto">
          <Menu className="w-6 h-6 cursor-pointer hover:text-accent" />
          <span className="text-xs font-sans font-bold tracking-widest hidden lg:block">INDEX</span>
        </div>
        
        <div className="flex-2 text-center">
          <h1 className="text-4xl md:text-6xl font-black tracking-tight uppercase leading-none font-serif">
            KLIPING BISNIS<span className="text-accent">.</span>AI
          </h1>
          <p className="text-xs md:text-sm italic mt-2 text-gray-600 font-body">
            "Agregator Berita: Bisnis Indonesia • Kompas • Media Indonesia • Sindo"
          </p>
        </div>

        <div className="flex-1 flex justify-end items-center gap-4 self-end md:self-auto">
          <span className="text-xs font-sans font-bold tracking-widest hidden lg:block">PENCARIAN</span>
          <Search className="w-6 h-6 cursor-pointer hover:text-accent" />
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-t-4 border-double border-ink/80 border-b border-gray-300 mb-0">
        <nav className="flex justify-center flex-wrap">
          {navItems.map((item) => (
            <button
              key={item.value}
              onClick={() => onSectionChange(item.value)}
              className={`
                px-4 md:px-8 py-3 font-sans text-xs md:text-sm font-bold uppercase tracking-widest transition-colors relative
                ${currentSection === item.value ? 'text-accent' : 'text-gray-600 hover:text-black'}
              `}
            >
              {item.label}
              {currentSection === item.value && (
                <span className="absolute bottom-0 left-0 w-full h-1 bg-accent"></span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Market Ticker Bar */}
      <div className="bg-gray-100 border-b border-gray-300 py-2 px-4 overflow-hidden relative">
        <div className="flex gap-8 items-center text-sm font-sans whitespace-nowrap overflow-x-auto scrollbar-hide">
            <span className="font-bold text-accent">PASAR SPOT:</span>
            {marketData ? (
              <>
                <span className="flex items-center gap-1">
                  <span className="text-gray-500">IHSG:</span> 
                  <span className="font-semibold">{marketData.ihsg}</span>
                </span>
                <span className="w-px h-4 bg-gray-300"></span>
                <span className="flex items-center gap-1">
                  <span className="text-gray-500">USD/IDR:</span> 
                  <span className="font-semibold">{marketData.usdIdr}</span>
                </span>
                <span className="w-px h-4 bg-gray-300"></span>
                <span className="flex items-center gap-1">
                  <span className="text-gray-500">EMAS:</span> 
                  <span className="font-semibold">{marketData.gold}</span>
                </span>
                <span className="w-px h-4 bg-gray-300"></span>
                <span className="italic text-gray-600 truncate max-w-md">"{marketData.summary}"</span>
              </>
            ) : (
              <span className="text-gray-400 italic">Memuat data pasar...</span>
            )}
        </div>
      </div>
    </header>
  );
};

export default PaperHeader;