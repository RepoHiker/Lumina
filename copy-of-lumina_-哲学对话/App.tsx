import React, { useState } from 'react';
import { PHILOSOPHERS } from './constants';
import { Philosopher, Region } from './types';
import PhilosopherCard from './components/PhilosopherCard';
import ChatInterface from './components/ChatInterface';
import { Search, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [selectedPhilosopher, setSelectedPhilosopher] = useState<Philosopher | null>(null);
  const [filterRegion, setFilterRegion] = useState<Region | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPhilosophers = PHILOSOPHERS.filter(p => {
    const matchesRegion = filterRegion === 'All' || p.region === filterRegion;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  const getFilterLabel = (region: Region | 'All') => {
    switch (region) {
      case 'All': return '全部';
      case Region.WEST: return '西方';
      case Region.EAST: return '东方';
      case Region.UNIVERSAL: return '万象';
      default: return region;
    }
  };

  if (selectedPhilosopher) {
    return (
      <ChatInterface 
        philosopher={selectedPhilosopher} 
        onBack={() => setSelectedPhilosopher(null)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-wisdom-dark text-slate-200 font-sans selection:bg-wisdom-gold selection:text-wisdom-dark overflow-y-auto custom-scrollbar">
      
      {/* Hero Section */}
      <div className="relative pt-20 pb-12 px-6 text-center overflow-hidden">
        {/* Abstract Background Decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-slate-800/20 to-transparent -z-10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-wisdom-gold/10 border border-wisdom-gold/20 text-wisdom-gold text-xs font-mono mb-6 uppercase tracking-widest animate-fade-in-up">
          <Sparkles className="w-3 h-3" />
          <span>心灵对话</span>
        </div>
        
        <h1 className="font-serif text-5xl md:text-6xl text-slate-100 mb-6 tracking-tight">
          Lumina
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg md:text-xl font-light leading-relaxed">
          向历史上的伟大思想家寻求指引。<br className="hidden md:block"/>
          与东西方圣贤对话，寻找清明。
        </p>
      </div>

      {/* Controls */}
      <div className="sticky top-0 z-20 bg-wisdom-dark/95 backdrop-blur-md border-b border-white/5 py-4">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Region Tabs */}
          <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-800 overflow-x-auto no-scrollbar">
            {(['All', Region.WEST, Region.EAST, Region.UNIVERSAL] as const).map((region) => (
              <button
                key={region}
                onClick={() => setFilterRegion(region)}
                className={`
                  px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap
                  ${filterRegion === region 
                    ? 'bg-slate-700 text-slate-100 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-300'}
                `}
              >
                {getFilterLabel(region)}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-64 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-wisdom-gold transition-colors" />
            <input 
              type="text" 
              placeholder="搜索哲学家..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-wisdom-gold/30 focus:ring-1 focus:ring-wisdom-gold/10 transition-all placeholder-slate-600"
            />
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {filteredPhilosophers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPhilosophers.map((philosopher) => (
              <div key={philosopher.id} className="h-[420px]">
                <PhilosopherCard 
                  philosopher={philosopher} 
                  onSelect={setSelectedPhilosopher} 
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-slate-500 font-serif italic text-lg">“你寻找的智慧不在名单中。”</p>
            <button 
              onClick={() => {setFilterRegion('All'); setSearchQuery('');}}
              className="mt-4 text-wisdom-gold hover:underline text-sm"
            >
              清除筛选
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="py-8 text-center border-t border-white/5 bg-wisdom-dark text-slate-600 text-sm">
        <p>&copy; {new Date().getFullYear()} Lumina. 思想的栖息地。</p>
      </footer>
    </div>
  );
};

export default App;