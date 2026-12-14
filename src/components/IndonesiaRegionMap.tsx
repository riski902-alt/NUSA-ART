import React from 'react';
import { MapPin } from 'lucide-react';
import { REGIONS } from '../data/questions';
import { RegionId } from '../types/game';

interface IndonesiaRegionMapProps {
  selectedRegion: RegionId;
  onSelectRegion: (region: RegionId) => void;
  questionCounts: Record<RegionId, number>;
}

export const IndonesiaRegionMap: React.FC<IndonesiaRegionMapProps> = ({
  selectedRegion,
  onSelectRegion,
  questionCounts,
}) => {
  const islands: Array<{
    id: Exclude<RegionId, 'Semua Nusantara'>;
    label: string;
    path: string;
    labelPos: { x: number; y: number };
  }> = [
    {
      id: 'Sumatera',
      label: 'Sumatera',
      path: 'M 62 56 L 105 44 L 154 78 L 198 134 L 224 186 L 194 202 L 154 166 L 116 118 L 70 84 Z',
      labelPos: { x: 140, y: 125 },
    },
    {
      id: 'Jawa',
      label: 'Jawa',
      path: 'M 232 212 L 315 206 L 392 216 L 386 240 L 295 238 L 228 232 Z',
      labelPos: { x: 310, y: 224 },
    },
    {
      id: 'Bali & Nusa Tenggara',
      label: 'Bali & NTT',
      path: 'M 402 222 L 456 220 L 538 228 L 570 242 L 520 250 L 444 244 L 398 238 Z',
      labelPos: { x: 478, y: 236 },
    },
    {
      id: 'Kalimantan',
      label: 'Kalimantan',
      path: 'M 304 92 L 368 62 L 434 74 L 444 134 L 408 176 L 336 174 L 298 142 Z',
      labelPos: { x: 372, y: 122 },
    },
    {
      id: 'Sulawesi',
      label: 'Sulawesi',
      path: 'M 484 78 L 542 74 L 552 104 L 526 118 L 546 154 L 516 178 L 494 148 L 472 164 L 466 114 Z',
      labelPos: { x: 510, y: 126 },
    },
    {
      id: 'Maluku & Papua',
      label: 'Maluku & Papua',
      path: 'M 604 108 L 656 104 L 692 126 L 758 118 L 818 146 L 820 198 L 762 192 L 716 176 L 672 178 L 616 150 Z',
      labelPos: { x: 718, y: 152 },
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">Pilih Wilayah Budaya Nusantara</h3>
          <p className="text-xs text-slate-400">
            Klik pulau di peta atau pilih langsung tombol wilayah di bawah untuk menyaring asal budaya soal.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSelectRegion('Semua Nusantara')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            selectedRegion === 'Semua Nusantara'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Seluruh Nusantara ({questionCounts['Semua Nusantara']})
        </button>
      </div>

      {/* Interactive Stylized Map */}
      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0A1428] p-2">
        <svg
          viewBox="0 0 880 275"
          className="h-auto w-full"
          role="group"
          aria-label="Peta interaktif daerah budaya Indonesia"
        >
          {/* Subtle Archipelago Grid */}
          <line x1="0" y1="138" x2="880" y2="138" stroke="#1E293B" strokeDasharray="6 6" strokeWidth="1" />
          <line x1="440" y1="0" x2="440" y2="275" stroke="#1E293B" strokeDasharray="6 6" strokeWidth="1" />

          {islands.map((island) => {
            const isSelected =
              selectedRegion === island.id || selectedRegion === 'Semua Nusantara';
            const isExact = selectedRegion === island.id;
            const count = questionCounts[island.id] || 0;

            return (
              <g
                key={island.id}
                onClick={() => onSelectRegion(island.id)}
                className="cursor-pointer group"
                role="button"
                tabIndex={0}
                aria-label={`Pilih wilayah ${island.label}, ${count} soal tersedia`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRegion(island.id);
                  }
                }}
              >
                <path
                  d={island.path}
                  fill={isExact ? '#F59E0B' : isSelected ? '#0EA5E9' : '#334155'}
                  fillOpacity={isExact ? 0.92 : isSelected ? 0.45 : 0.4}
                  stroke={isExact ? '#FEF3C7' : isSelected ? '#7DD3FC' : '#64748B'}
                  strokeWidth={isExact ? 2.5 : 1.5}
                  className="transition-all duration-200 group-hover:fill-amber-400 group-hover:fill-opacity-80"
                />
                <text
                  x={island.labelPos.x}
                  y={island.labelPos.y}
                  textAnchor="middle"
                  fill={isExact ? '#0F172A' : '#F8FAFC'}
                  fontSize="12"
                  fontWeight="700"
                  className="pointer-events-none select-none"
                >
                  {island.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Region Quick Buttons */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {REGIONS.filter((r) => r.id !== 'Semua Nusantara').map((region) => {
          const active = selectedRegion === region.id;
          const count = questionCounts[region.id] || 0;
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => onSelectRegion(region.id)}
              className={`flex min-h-[44px] flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                  : 'border-slate-700/80 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
              }`}
            >
              <span className="w-full truncate text-xs font-bold">{region.label}</span>
              <span className="font-mono-num text-[11px] text-slate-400">{count} soal</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
