import React from 'react';
import { Philosopher, Region } from '../types';
import { User, Sparkles } from 'lucide-react';

interface Props {
  philosopher: Philosopher;
  onSelect: (p: Philosopher) => void;
}

const PhilosopherCard: React.FC<Props> = ({ philosopher, onSelect }) => {
  const getBadgeStyle = (region: Region) => {
    switch (region) {
      case Region.EAST:
        return 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10';
      case Region.WEST:
        return 'border-amber-500/30 text-amber-400 bg-amber-500/10';
      case Region.UNIVERSAL:
        return 'border-violet-500/30 text-violet-400 bg-violet-500/10';
      default:
        return 'border-slate-500/30 text-slate-400 bg-slate-500/10';
    }
  };

  const getRegionLabel = (region: Region) => {
    switch (region) {
      case Region.EAST:
        return '东方';
      case Region.WEST:
        return '西方';
      case Region.UNIVERSAL:
        return '万象';
      default:
        return region;
    }
  };

  return (
    <button
      onClick={() => onSelect(philosopher)}
      className="group relative flex flex-col h-full overflow-hidden rounded-2xl bg-wisdom-stone border border-slate-700/50 transition-all duration-300 hover:border-wisdom-gold/50 hover:shadow-2xl hover:shadow-wisdom-gold/10 text-left"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${philosopher.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
      
      <div className="p-6 relative z-10 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-slate-600 group-hover:border-wisdom-gold transition-colors">
             {/* Using abstract placeholder images or icons if real avatars aren't available */}
            <img src={philosopher.avatarUrl} alt={philosopher.name} className="h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
          </div>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${getBadgeStyle(philosopher.region)}`}>
            {getRegionLabel(philosopher.region)}
          </span>
        </div>

        <h3 className="font-serif text-2xl text-slate-100 mb-1 group-hover:text-wisdom-gold transition-colors">
          {philosopher.name}
        </h3>
        <p className="text-xs text-slate-400 mb-4 font-mono uppercase tracking-wider">
          {philosopher.title} • {philosopher.era}
        </p>
        
        <p className="text-sm text-slate-300 leading-relaxed mb-6 line-clamp-3">
          {philosopher.description}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-700/50">
          <p className="font-serif italic text-slate-400 text-sm group-hover:text-slate-200 transition-colors">
            "{philosopher.quote}"
          </p>
        </div>
      </div>
    </button>
  );
};

export default PhilosopherCard;