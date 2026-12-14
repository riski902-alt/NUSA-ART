import React from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { TeamState } from '../types/game';

interface TeamQuizPanelProps {
  team: TeamState;
  side: 'left' | 'right';
  disabled: boolean;
  onAnswer: (teamId: 'teamA' | 'teamB', optionIndex: number) => void;
  onAskAstraHint: (team: TeamState) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const TEAM_A_KEYS = ['1', '2', '3', '4'];
const TEAM_B_KEYS = ['7', '8', '9', '0'];

export const TeamQuizPanel: React.FC<TeamQuizPanelProps> = ({
  team,
  side,
  disabled,
  onAnswer,
  onAskAstraHint,
}) => {
  const question = team.deck[team.currentIndex % team.deck.length];
  const isLeft = side === 'left';
  const now = Date.now();
  const isCoolingDown = team.cooldownUntil > now;
  const shortcutKeys = isLeft ? TEAM_A_KEYS : TEAM_B_KEYS;

  const accentBorder = isLeft ? 'border-rose-500/40' : 'border-sky-500/40';
  const accentHeaderBg = isLeft ? 'bg-rose-500/10' : 'bg-sky-500/10';
  const accentText = isLeft ? 'text-rose-300' : 'text-sky-300';
  const optionHover = isLeft
    ? 'hover:border-rose-400/70 hover:bg-rose-500/10 focus-visible:ring-rose-400'
    : 'hover:border-sky-400/70 hover:bg-sky-500/10 focus-visible:ring-sky-400';

  if (!question) return null;

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border ${accentBorder} bg-slate-900/90 shadow-lg`}
      aria-label={`Panel Soal ${team.name}`}
    >
      {/* Top Header */}
      <div className={`flex items-center justify-between gap-3 border-b border-slate-800 ${accentHeaderBg} px-5 py-3.5`}>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-sm ${isLeft ? 'bg-rose-500' : 'bg-sky-500'}`}
              aria-hidden="true"
            />
            <h3 className="truncate text-base font-bold text-white">{team.name}</h3>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <span>Soal #{team.currentIndex + 1}</span>
            <span aria-hidden="true">·</span>
            <span>Benar {team.correctCount}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-amber-300">
              Berturut {Math.min(team.streak, 5)}/5
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAskAstraHint(team)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20 whitespace-nowrap shrink-0 cursor-pointer"
          title="Minta petunjuk budaya dari Astra AI Mentor"
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Clue Astra
        </button>
      </div>

      {/* Question Metadata + Prompt */}
      <div className="flex-1 px-5 py-4">
        {/* Zero-Pill Metadata Line */}
        <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
          <span className={accentText}>{question.branch}</span>
          <span aria-hidden="true">·</span>
          <span>{question.region}</span>
          <span aria-hidden="true">·</span>
          <span>Level {question.difficulty}</span>
          {question.isOfficialPdf && question.pdfNumber && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300">Soal PDF No. {question.pdfNumber}</span>
            </>
          )}
        </div>

        <p className="text-base font-semibold leading-relaxed text-slate-100">
          {question.prompt}
        </p>

        {/* Feedback Banner if recently answered */}
        {team.lastFeedback && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
              team.lastFeedback.isCorrect
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
            }`}
          >
            {team.lastFeedback.isCorrect ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            )}
            <span>{team.lastFeedback.message}</span>
          </div>
        )}

        {/* Answer Options A B C D */}
        <div className="mt-4 grid grid-cols-1 gap-2.5">
          {question.options.map((optText, idx) => {
            const letter = OPTION_LETTERS[idx];
            const keyHint = shortcutKeys[idx];
            return (
              <button
                key={letter}
                type="button"
                disabled={disabled || isCoolingDown}
                onClick={() => onAnswer(team.id, idx)}
                className={`group flex min-h-[50px] w-full items-center justify-between gap-3 rounded-xl border border-slate-700/90 bg-slate-800/70 px-4 py-2.5 text-left text-sm font-medium text-slate-100 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${optionHover}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                      isLeft
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                        : 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="leading-snug text-slate-100">{optText}</span>
                </div>
                <span className="font-mono-num hidden rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[11px] text-slate-400 sm:inline-block shrink-0">
                  {keyHint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Keyboard Tip */}
      <div className="border-t border-slate-800/80 px-5 py-2.5 text-[11px] text-slate-400">
        {isLeft
          ? 'Pintasan keyboard Tim 1: tombol angka 1, 2, 3, atau 4 (atau klik langsung).'
          : 'Pintasan keyboard Tim 2: tombol angka 7, 8, 9, atau 0 (atau klik langsung).'}
      </div>
    </div>
  );
};
