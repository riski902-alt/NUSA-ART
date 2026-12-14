import React from 'react';
import { Flame, Trophy } from 'lucide-react';

interface TugOfWarArenaProps {
  ropePosition: number; // -100 (Tim A menang) sampai +100 (Tim B menang)
  teamAName: string;
  teamBName: string;
  teamAScore: number;
  teamBScore: number;
  teamAStreak: number;
  teamBStreak: number;
  lastPullTeam: 'teamA' | 'teamB' | null;
  lastPullId: number;
  timeLeft: number;
  winThreshold: number;
}

function PullerCharacter({
  color,
  accent,
  facing,
  isPulling,
  offsetX,
}: {
  color: string;
  accent: string;
  facing: 'left' | 'right';
  isPulling: boolean;
  offsetX: number;
}) {
  const dir = facing === 'left' ? -1 : 1;
  const leanDeg = isPulling ? dir * -14 : dir * -5;

  return (
    <g
      transform={`translate(${offsetX}, 0) rotate(${leanDeg}, 0, 52)`}
      style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
    >
      {/* Shadow */}
      <ellipse cx="0" cy="64" rx="14" ry="4" fill="rgba(2, 6, 23, 0.45)" />
      {/* Back Leg */}
      <path
        d={`M ${dir * -4} 42 L ${dir * -14} 61`}
        stroke="#0F172A"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Front Leg */}
      <path
        d={`M ${dir * 5} 42 L ${dir * 12} 61`}
        stroke="#1E293B"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Torso with Batik Sash */}
      <rect x="-10" y="18" width="20" height="26" rx="7" fill={color} />
      <path d="M -9 34 L 9 30 L 9 36 L -9 40 Z" fill={accent} opacity="0.9" />
      {/* Head */}
      <circle cx="0" cy="8" r="10" fill="#FDE68A" />
      {/* Traditional Ikat Kepala / Udeng */}
      <path d="M -10 5 Q 0 -4 10 5 L 11 1 Q 0 -9 -11 1 Z" fill={color} />
      <circle cx={dir * -7} cy="3" r="2.5" fill={accent} />
      {/* Eyes */}
      <circle cx={dir * 4} cy="8" r="1.5" fill="#0F172A" />
      {/* Arms gripping rope */}
      <path
        d={`M ${dir * 4} 24 L ${dir * 20} 29`}
        stroke="#FDE68A"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx={dir * 20} cy="29" r="3.5" fill="#F59E0B" />
    </g>
  );
}

export const TugOfWarArena: React.FC<TugOfWarArenaProps> = ({
  ropePosition,
  teamAName,
  teamBName,
  teamAScore,
  teamBScore,
  teamAStreak,
  teamBStreak,
  lastPullTeam,
  lastPullId,
  timeLeft,
  winThreshold,
}) => {
  // Map ropePosition (-winThreshold .. +winThreshold) ke pergeseran visual piksel (-130 .. +130)
  const clamped = Math.max(-winThreshold, Math.min(winThreshold, ropePosition));
  const pixelShift = (clamped / winThreshold) * 135;
  const percentTowardA = Math.round(((winThreshold - clamped) / (winThreshold * 2)) * 100);
  const percentTowardB = 100 - percentTowardA;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <section
      aria-label="Arena Tarik Tambang Nusantara"
      className="relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/90 shadow-xl"
    >
      {/* Top Scoreboard Strip */}
      <div className="grid grid-cols-3 items-center gap-4 border-b border-slate-800 bg-slate-950/70 px-5 py-3">
        {/* Tim Merah */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 shrink-0 rounded-sm bg-rose-500" aria-hidden="true" />
              <span className="truncate text-sm font-bold text-white sm:text-base">{teamAName}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Dominasi {percentTowardA}%</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono-num font-semibold">{Math.min(teamAStreak, 5)}/5</span>
              </span>
              <span className="inline-flex items-center gap-1" aria-label={`Beruntun ${teamAStreak} dari 5`}>
                {[1, 2, 3, 4, 5].map((step) => (
                  <span
                    key={step}
                    className={`h-2 w-3 rounded-sm transition-colors ${
                      teamAStreak >= step ? 'bg-amber-400' : 'bg-slate-700'
                    }`}
                  />
                ))}
              </span>
            </div>
          </div>
          <div className="font-mono-num text-2xl font-bold text-rose-400 sm:text-3xl">
            {teamAScore}
          </div>
        </div>

        {/* Center Match Clock & Status */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="font-mono-num text-xl font-bold tracking-tight text-amber-300 sm:text-2xl">
            {formatTime(timeLeft)}
          </div>
          <div className="text-xs font-medium text-slate-400">
            {ropePosition === 0
              ? 'Berhadapan · Seimbang'
              : ropePosition < 0
                ? `${teamAName} Memimpin`
                : `${teamBName} Memimpin`}
          </div>
        </div>

        {/* Tim Biru */}
        <div className="flex items-center justify-between gap-3">
          <div className="font-mono-num text-2xl font-bold text-sky-400 sm:text-3xl">
            {teamBScore}
          </div>
          <div className="min-w-0 text-right">
            <div className="flex items-center justify-end gap-2">
              <span className="truncate text-sm font-bold text-white sm:text-base">{teamBName}</span>
              <span className="inline-block h-3 w-3 shrink-0 rounded-sm bg-sky-500" aria-hidden="true" />
            </div>
            <div className="mt-1 flex flex-wrap items-center justify-end gap-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1" aria-label={`Beruntun ${teamBStreak} dari 5`}>
                {[1, 2, 3, 4, 5].map((step) => (
                  <span
                    key={step}
                    className={`h-2 w-3 rounded-sm transition-colors ${
                      teamBStreak >= step ? 'bg-amber-400' : 'bg-slate-700'
                    }`}
                  />
                ))}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono-num font-semibold">{Math.min(teamBStreak, 5)}/5</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Dominasi {percentTowardB}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2D Animated Tug-of-War Stage */}
      <div
        key={lastPullId}
        className={`relative h-40 w-full bg-gradient-to-b from-slate-900 via-[#131f38] to-slate-950 px-4 sm:h-44 ${
          lastPullTeam ? 'animate-tug-shake' : ''
        }`}
      >
        <svg
          viewBox="0 0 900 170"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Visualisasi Tarik Tambang: ${teamAName} vs ${teamBName}`}
        >
          <defs>
            <linearGradient id="stageFloor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id="ropeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Subtle Nusantara Gunungan Silhouette Backdrop */}
          <path
            d="M 450 18 L 495 85 L 478 130 L 422 130 L 405 85 Z"
            fill="#1E293B"
            opacity="0.55"
          />
          <path
            d="M 450 28 L 484 84 L 470 124 L 430 124 L 416 84 Z"
            fill="none"
            stroke="#334155"
            strokeWidth="1.5"
            opacity="0.7"
          />

          {/* Arena Ground */}
          <rect x="30" y="130" width="840" height="32" rx="6" fill="url(#stageFloor)" stroke="#334155" strokeWidth="1" />

          {/* Win Zone Markers (Left = Merah, Right = Biru) */}
          <rect x="40" y="130" width="130" height="32" rx="6" fill="#E11D48" opacity="0.16" />
          <line x1="170" y1="120" x2="170" y2="162" stroke="#FB7185" strokeWidth="2.5" strokeDasharray="4 4" />
          <text x="105" y="150" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="700">
            GARIS MENANG
          </text>

          <rect x="730" y="130" width="130" height="32" rx="6" fill="#0284C7" opacity="0.16" />
          <line x1="730" y1="120" x2="730" y2="162" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="4 4" />
          <text x="795" y="150" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="700">
            GARIS MENANG
          </text>

          {/* Center Pit Line */}
          <line x1="450" y1="112" x2="450" y2="164" stroke="#F59E0B" strokeWidth="2.5" />
          <circle cx="450" cy="146" r="4" fill="#F59E0B" />

          {/* Moving Tug Group (Rope + Both Teams) */}
          <g
            transform={`translate(${pixelShift}, 0)`}
            style={{ transition: 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            {/* Braided Hemp Rope */}
            <line
              x1="150"
              y1="97"
              x2="750"
              y2="97"
              stroke="#78350F"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <line
              x1="150"
              y1="97"
              x2="750"
              y2="97"
              stroke="url(#ropeGrad)"
              strokeWidth="5"
              strokeDasharray="10 6"
              strokeLinecap="round"
            />

            {/* Tim Merah Pullers (Sisi kiri menghadap ke kanan berhadapan dengan Tim Biru, menarik ke kiri) */}
            <g transform="translate(0, 68)">
              <PullerCharacter
                color="#E11D48"
                accent="#FBBF24"
                facing="right"
                isPulling={lastPullTeam === 'teamA'}
                offsetX={210}
              />
              <PullerCharacter
                color="#BE123C"
                accent="#FDE047"
                facing="right"
                isPulling={lastPullTeam === 'teamA'}
                offsetX={268}
              />
              <PullerCharacter
                color="#F43F5E"
                accent="#FBBF24"
                facing="right"
                isPulling={lastPullTeam === 'teamA'}
                offsetX={326}
              />
            </g>

            {/* Tim Biru Pullers (Sisi kanan menghadap ke kiri berhadapan dengan Tim Merah, menarik ke kanan) */}
            <g transform="translate(0, 68)">
              <PullerCharacter
                color="#0EA5E9"
                accent="#FBBF24"
                facing="left"
                isPulling={lastPullTeam === 'teamB'}
                offsetX={574}
              />
              <PullerCharacter
                color="#0284C7"
                accent="#FDE047"
                facing="left"
                isPulling={lastPullTeam === 'teamB'}
                offsetX={632}
              />
              <PullerCharacter
                color="#0369A1"
                accent="#FBBF24"
                facing="left"
                isPulling={lastPullTeam === 'teamB'}
                offsetX={690}
              />
            </g>

            {/* Central Golden Medallion + Merah Putih Ribbon + Synced Shockwave */}
            <g transform="translate(450, 97)">
              {lastPullTeam && (
                <>
                  <circle
                    key={`ring-${lastPullId}`}
                    cx="0"
                    cy="0"
                    r="16"
                    fill="none"
                    stroke={lastPullTeam === 'teamA' ? '#FB7185' : '#38BDF8'}
                    strokeWidth="3"
                    className="animate-shockwave"
                  />
                  <g
                    key={`sparks-${lastPullId}`}
                    className={
                      lastPullTeam === 'teamA' ? 'animate-spark-left' : 'animate-spark-right'
                    }
                  >
                    <line
                      x1={lastPullTeam === 'teamA' ? -14 : 14}
                      y1="-8"
                      x2={lastPullTeam === 'teamA' ? -34 : 34}
                      y2="-12"
                      stroke="#FBBF24"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1={lastPullTeam === 'teamA' ? -16 : 16}
                      y1="0"
                      x2={lastPullTeam === 'teamA' ? -42 : 42}
                      y2="0"
                      stroke="#FEF3C7"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <line
                      x1={lastPullTeam === 'teamA' ? -14 : 14}
                      y1="8"
                      x2={lastPullTeam === 'teamA' ? -34 : 34}
                      y2="12"
                      stroke="#FBBF24"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </g>
                </>
              )}
              <path d="M -8 6 L -12 30 L -3 24 L 0 30 L 3 24 L 12 30 L 8 6 Z" fill="#E11D48" />
              <circle cx="0" cy="0" r="11" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="4" fill="#78350F" />
            </g>

            {/* Dust Puffs under pulling team's feet */}
            {lastPullTeam === 'teamA' && (
              <g key={`dustA-${lastPullId}`} transform="translate(268, 130)" className="animate-dust-float">
                <circle cx="-35" cy="0" r="6" fill="#FDA4AF" opacity="0.45" />
                <circle cx="0" cy="-3" r="8" fill="#FDE68A" opacity="0.5" />
                <circle cx="38" cy="0" r="6" fill="#FDA4AF" opacity="0.45" />
              </g>
            )}
            {lastPullTeam === 'teamB' && (
              <g key={`dustB-${lastPullId}`} transform="translate(632, 130)" className="animate-dust-float">
                <circle cx="-38" cy="0" r="6" fill="#7DD3FC" opacity="0.45" />
                <circle cx="0" cy="-3" r="8" fill="#FDE68A" opacity="0.5" />
                <circle cx="35" cy="0" r="6" fill="#7DD3FC" opacity="0.45" />
              </g>
            )}
          </g>
        </svg>

        {/* Match Point 4/5 Alert */}
        {(teamAStreak === 4 || teamBStreak === 4) && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-lg border border-amber-400/60 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200 backdrop-blur-sm">
            MATCH POINT! {teamAStreak === 4 ? teamAName : teamBName} (4/5 Berturut)
          </div>
        )}

        {/* Dust Burst Feedback Badge on Recent Pull */}
        {lastPullTeam && (
          <div
            key={`badge-${lastPullId}`}
            className={`pointer-events-none absolute top-3 flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold shadow-md animate-dust-float ${
              lastPullTeam === 'teamA'
                ? 'left-6 bg-rose-500/90 text-white'
                : 'right-6 bg-sky-500/90 text-white'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lastPullTeam === 'teamA' ? `${teamAName} TARIK!` : `${teamBName} TARIK!`}</span>
          </div>
        )}
      </div>

      {/* Bottom Tug Tension Progress Bar */}
      <div className="flex items-center gap-3 border-t border-slate-800 bg-slate-950/80 px-5 py-2">
        <span className="whitespace-nowrap text-xs font-semibold text-rose-400">
          Target {teamAName}
        </span>
        <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-sky-500 opacity-30"
          />
          {/* Marker position */}
          <div
            className="absolute top-0 h-full w-3 -translate-x-1/2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)] transition-all duration-300"
            style={{ left: `${percentTowardB}%` }}
          />
          <div className="absolute top-0 left-1/2 h-full w-0.5 -translate-x-1/2 bg-white/40" />
        </div>
        <span className="whitespace-nowrap text-xs font-semibold text-sky-400">
          Target {teamBName}
        </span>
      </div>
    </section>
  );
};
