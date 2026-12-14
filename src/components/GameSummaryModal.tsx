import React from 'react';
import { AudioLines, CheckCircle2, RotateCcw, Settings2, Trophy, XCircle } from 'lucide-react';
import { AnswerLogItem, TeamState } from '../types/game';

interface GameSummaryModalProps {
  teamA: TeamState;
  teamB: TeamState;
  ropePosition: number;
  forcedWinner: 'teamA' | 'teamB' | null;
  winReason: 'streak5' | 'rope' | 'time' | null;
  answerLog: AnswerLogItem[];
  onPlayAgain: () => void;
  onBackToSetup: () => void;
  onAskAstraAboutQuestion: (log: AnswerLogItem) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export const GameSummaryModal: React.FC<GameSummaryModalProps> = ({
  teamA,
  teamB,
  ropePosition,
  forcedWinner,
  winReason,
  answerLog,
  onPlayAgain,
  onBackToSetup,
  onAskAstraAboutQuestion,
}) => {
  const winner: 'teamA' | 'teamB' | 'draw' =
    forcedWinner ??
    (ropePosition < 0
      ? 'teamA'
      : ropePosition > 0
        ? 'teamB'
        : teamA.score > teamB.score
          ? 'teamA'
          : teamB.score > teamA.score
            ? 'teamB'
            : 'draw');

  const winReasonLabel =
    winReason === 'streak5'
      ? 'Menang Cepat: 5 Jawaban Benar Berturut-Turut!'
      : winReason === 'rope'
        ? 'Menang Tarikan Penuh ke Garis Kemenangan!'
        : winReason === 'time'
          ? 'Waktu Habis · Menang Keunggulan Posisi & Skor'
          : 'Evaluasi Seni Budaya Nusantara · Jenjang SMP/MTs';

  const accuracy = (t: TeamState) => {
    const total = t.correctCount + t.wrongCount;
    return total === 0 ? 0 : Math.round((t.correctCount / total) * 100);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Hasil Akhir Pertandingan"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        {/* Victory Banner */}
        <div className="border-b border-slate-800 bg-gradient-to-r from-slate-950 via-[#172542] to-slate-950 px-6 py-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {winner === 'draw'
              ? 'Pertandingan Berakhir Seri!'
              : winner === 'teamA'
                ? `${teamA.name} Memenangkan Tarik Tambang!`
                : `${teamB.name} Memenangkan Tarik Tambang!`}
          </h2>
          <p className="mt-1 text-sm font-medium text-amber-300">
            {winReasonLabel}
          </p>
        </div>

        {/* Team Comparison Metrics */}
        <div className="grid grid-cols-1 gap-4 border-b border-slate-800 bg-slate-950/40 px-6 py-4 sm:grid-cols-2">
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">{teamA.name}</span>
              <span className="font-mono-num text-2xl font-bold text-rose-300">{teamA.score}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-300">
              <span>Benar: {teamA.correctCount}</span>
              <span>·</span>
              <span>Akurasi: {accuracy(teamA)}%</span>
              <span>·</span>
              <span>Kombo Maks: {teamA.maxStreak}x</span>
            </div>
          </div>

          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">{teamB.name}</span>
              <span className="font-mono-num text-2xl font-bold text-sky-300">{teamB.score}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-300">
              <span>Benar: {teamB.correctCount}</span>
              <span>·</span>
              <span>Akurasi: {accuracy(teamB)}%</span>
              <span>·</span>
              <span>Kombo Maks: {teamB.maxStreak}x</span>
            </div>
          </div>
        </div>

        {/* Pembahasan & Review Jawaban */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <h3 className="mb-3 text-sm font-bold text-slate-200">
            Pembahasan Soal Pertandingan ({answerLog.length} Jawaban)
          </h3>

          {answerLog.length === 0 ? (
            <p className="text-sm text-slate-400">Belum ada soal yang sempat terjawab pada ronde ini.</p>
          ) : (
            <div className="space-y-3">
              {answerLog.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span
                        className={`font-bold ${
                          item.teamId === 'teamA' ? 'text-rose-300' : 'text-sky-300'
                        }`}
                      >
                        {item.teamName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.question.branch}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.question.region}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        item.isCorrect ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {item.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Benar (+{item.pointsAwarded})
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Kurang Tepat
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-100">{item.question.prompt}</p>
                  <p className="mt-1.5 text-xs text-emerald-300">
                    Kunci: {LETTERS[item.question.correctIndex]}.{' '}
                    {item.question.options[item.question.correctIndex]}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {item.question.explanation}
                  </p>

                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => onAskAstraAboutQuestion(item)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                    >
                      <AudioLines className="h-3.5 w-3.5" aria-hidden="true" />
                      Tanya Astra AI tentang soal ini
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 bg-slate-950 px-6 py-4">
          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            Ubah Daerah & Level
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-5 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Main Lagi
          </button>
        </div>
      </div>
    </div>
  );
};
