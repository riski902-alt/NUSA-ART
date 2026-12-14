import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  History,
  Music,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  QUESTION_BANK,
  REGIONS,
  buildNonCollidingTeamDecks,
  getFilteredQuestions,
} from './data/questions';
import {
  AnswerLogItem,
  ArtBranch,
  DifficultyLevel,
  GamePhase,
  MatchRecord,
  QuestionSourceMode,
  QuizQuestion,
  RegionId,
  TeamState,
} from './types/game';
import { soundFX } from './utils/soundEffects';
import { musicEngine } from './utils/musicEngine';
import { TugOfWarArena } from './components/TugOfWarArena';
import { IndonesiaRegionMap } from './components/IndonesiaRegionMap';
import { TeamQuizPanel } from './components/TeamQuizPanel';
import { AstraMentorPanel } from './components/AstraMentorPanel';
import { GameSummaryModal } from './components/GameSummaryModal';

const WIN_THRESHOLD = 100;
const WIN_STREAK_TARGET = 5;
const PULL_BASE = 20;
const MATCH_DURATION_DEFAULT = 120;
const HISTORY_STORAGE_KEY = 'nusa_art_match_history_v1';

const BRANCH_OPTIONS: Array<ArtBranch | 'Semua Cabang'> = [
  'Semua Cabang',
  'Seni Rupa',
  'Seni Musik',
  'Seni Tari',
  'Seni Teater',
];

const DIFFICULTY_OPTIONS: DifficultyLevel[] = ['Semua Level', 'Mudah', 'Sedang', 'Sulit'];

function createInitialTeam(id: 'teamA' | 'teamB', name: string, deck: QuizQuestion[]): TeamState {
  return {
    id,
    name,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    streak: 0,
    maxStreak: 0,
    pulls: 0,
    deck,
    currentIndex: 0,
    cooldownUntil: 0,
    lastFeedback: null,
  };
}

export default function App() {
  // Pengaturan Pertandingan
  const [phase, setPhase] = useState<GamePhase>('SETUP');
  const [teamAName, setTeamAName] = useState('Tim Garuda Merah');
  const [teamBName, setTeamBName] = useState('Tim Bahari Biru');
  const [selectedRegion, setSelectedRegion] = useState<RegionId>('Semua Nusantara');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('Semua Level');
  const [selectedBranch, setSelectedBranch] = useState<ArtBranch | 'Semua Cabang'>('Semua Cabang');
  const [sourceMode, setSourceMode] = useState<QuestionSourceMode>('all');
  const [matchDuration, setMatchDuration] = useState<number>(MATCH_DURATION_DEFAULT);
  const [extraAiQuestions, setExtraAiQuestions] = useState<QuizQuestion[]>([]);

  // Audio, Musik Latar & Astra AI
  const [muted, setMuted] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [astraOpen, setAstraOpen] = useState(false);
  const [astraPendingPrompt, setAstraPendingPrompt] = useState<string | null>(null);
  const [astraContextQuestion, setAstraContextQuestion] = useState<string | undefined>(undefined);

  // State Permainan Aktif
  const [countdownVal, setCountdownVal] = useState(3);
  const [timeLeft, setTimeLeft] = useState(MATCH_DURATION_DEFAULT);
  const [ropePosition, setRopePosition] = useState(0); // -100 (Team A menang) .. +100 (Team B menang)
  const [lastPullTeam, setLastPullTeam] = useState<'teamA' | 'teamB' | null>(null);
  const [lastPullId, setLastPullId] = useState(0);
  const [forcedWinner, setForcedWinner] = useState<'teamA' | 'teamB' | null>(null);
  const [winReason, setWinReason] = useState<'streak5' | 'rope' | 'time' | null>(null);

  const [teamA, setTeamA] = useState<TeamState>(() =>
    createInitialTeam('teamA', 'Tim Garuda Merah', QUESTION_BANK)
  );
  const [teamB, setTeamB] = useState<TeamState>(() =>
    createInitialTeam('teamB', 'Tim Bahari Biru', QUESTION_BANK)
  );
  const [answerLog, setAnswerLog] = useState<AnswerLogItem[]>([]);
  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as MatchRecord[]) : [];
    } catch {
      return [];
    }
  });

  // Hitung jumlah soal per wilayah sesuai filter level & cabang
  const regionQuestionCounts = useMemo(() => {
    const counts = {} as Record<RegionId, number>;
    for (const r of REGIONS) {
      counts[r.id] = getFilteredQuestions({
        region: r.id,
        difficulty: selectedDifficulty,
        branch: selectedBranch,
        sourceMode,
        extraAiQuestions,
      }).length;
    }
    return counts;
  }, [selectedDifficulty, selectedBranch, sourceMode, extraAiQuestions]);

  const activePool = useMemo(
    () =>
      getFilteredQuestions({
        region: selectedRegion,
        difficulty: selectedDifficulty,
        branch: selectedBranch,
        sourceMode,
        extraAiQuestions,
      }),
    [selectedRegion, selectedDifficulty, selectedBranch, sourceMode, extraAiQuestions]
  );

  const saveMatchRecord = useCallback(
    (
      finalRope: number,
      finalA: TeamState,
      finalB: TeamState,
      explicitWinner?: 'teamA' | 'teamB' | null
    ) => {
      const winner: 'teamA' | 'teamB' | 'draw' =
        explicitWinner ??
        (finalRope < 0
          ? 'teamA'
          : finalRope > 0
            ? 'teamB'
            : finalA.score > finalB.score
              ? 'teamA'
              : finalB.score > finalA.score
                ? 'teamB'
                : 'draw');

      const rec: MatchRecord = {
        id: `match-${Date.now()}`,
        playedAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        winner,
        teamAName: finalA.name,
        teamBName: finalB.name,
        teamAScore: finalA.score,
        teamBScore: finalB.score,
        region: selectedRegion,
        difficulty: selectedDifficulty,
      };

      setMatchHistory((prev) => {
        const updated = [rec, ...prev].slice(0, 6);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage quota errors
        }
        return updated;
      });
    },
    [selectedRegion, selectedDifficulty]
  );

  const startGame = useCallback(() => {
    soundFX.playClick();
    const fallbackPool = getFilteredQuestions({
      region: 'Semua Nusantara',
      difficulty: 'Semua Level',
      branch: selectedBranch,
      sourceMode: 'all',
      extraAiQuestions,
    });
    const { deckA, deckB } = buildNonCollidingTeamDecks(activePool, fallbackPool);

    setTeamA(createInitialTeam('teamA', teamAName.trim() || 'Tim Garuda Merah', deckA));
    setTeamB(createInitialTeam('teamB', teamBName.trim() || 'Tim Bahari Biru', deckB));
    setRopePosition(0);
    setLastPullTeam(null);
    setForcedWinner(null);
    setWinReason(null);
    setAnswerLog([]);
    setTimeLeft(matchDuration);
    setCountdownVal(3);
    setPhase('COUNTDOWN');
  }, [activePool, selectedBranch, extraAiQuestions, teamAName, teamBName, matchDuration]);

  // Efek hitung mundur 3 - 2 - 1 - TARIK!
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;
    if (countdownVal > 0) {
      soundFX.playCountdownTick(false);
      const timer = setTimeout(() => setCountdownVal((c) => c - 1), 750);
      return () => clearTimeout(timer);
    }
    soundFX.playCountdownTick(true);
    const goTimer = setTimeout(() => setPhase('PLAYING'), 450);
    return () => clearTimeout(goTimer);
  }, [phase, countdownVal]);

  // Timer Pertandingan & Efek Ketegangan 10 Detik Terakhir
  useEffect(() => {
    if (phase !== 'PLAYING') {
      soundFX.stopMatchPulse();
      return;
    }
    if (timeLeft <= 0) {
      soundFX.playVictoryFanfare();
      setForcedWinner(null);
      setWinReason('time');
      saveMatchRecord(ropePosition, teamA, teamB, null);
      setPhase('GAME_OVER');
      return;
    }
    if (timeLeft <= 10) {
      soundFX.playTensionTick(timeLeft <= 5);
    }
    const interval = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, timeLeft, ropePosition, teamA, teamB, saveMatchRecord]);

  // Buka kunci AudioContext otomatis pada interaksi pertama untuk musik latar Nusantara
  useEffect(() => {
    const unlock = () => {
      musicEngine.unlockAndStart();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      musicEngine.stopLoop();
    };
  }, []);

  // Sinkronisasi tema musik latar (Lobby vs Battle) & ketukan pengiring
  const isUrgentMatch =
    phase === 'PLAYING' && (timeLeft <= 15 || teamA.streak === 4 || teamB.streak === 4);

  useEffect(() => {
    if (muted || !musicEnabled) {
      musicEngine.setEnabled(false);
    } else {
      musicEngine.setEnabled(true);
      musicEngine.setTheme(phase === 'PLAYING' ? 'battle' : 'lobby', isUrgentMatch);
    }
  }, [phase, muted, musicEnabled, isUrgentMatch]);

  // Jika musik dimatikan tetapi SFX aktif, tetap jalankan ritme kendang halus saat PLAYING
  useEffect(() => {
    if (phase !== 'PLAYING' || muted || musicEnabled) {
      soundFX.stopMatchPulse();
      return;
    }
    soundFX.startMatchPulse(isUrgentMatch);
    return () => soundFX.stopMatchPulse();
  }, [phase, muted, musicEnabled, isUrgentMatch]);

  // Clear cooldown UI re-render helper
  const [, setTick] = useState(0);
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const t = setInterval(() => setTick((n) => n + 1), 300);
    return () => clearInterval(t);
  }, [phase]);

  const handleAnswer = useCallback(
    (teamId: 'teamA' | 'teamB', optionIndex: number) => {
      if (phase !== 'PLAYING') return;

      const now = Date.now();
      const targetTeam = teamId === 'teamA' ? teamA : teamB;
      if (targetTeam.cooldownUntil > now) return;

      const currentQuestion = targetTeam.deck[targetTeam.currentIndex % targetTeam.deck.length];
      if (!currentQuestion) return;

      const isCorrect = optionIndex === currentQuestion.correctIndex;

      if (isCorrect) {
        const nextStreak = targetTeam.streak + 1;
        const streakBonus = nextStreak >= 3 ? 8 : 0;
        const difficultyMultiplier =
          currentQuestion.difficulty === 'Sulit'
            ? 1.25
            : currentQuestion.difficulty === 'Sedang'
              ? 1.1
              : 1;
        const pullPower = Math.round((PULL_BASE + streakBonus) * difficultyMultiplier);
        const pointsAwarded = 100 + (nextStreak - 1) * 25;

        soundFX.playRopePull(nextStreak);

        const rawNextRope =
          teamId === 'teamA'
            ? Math.max(-WIN_THRESHOLD, ropePosition - pullPower)
            : Math.min(WIN_THRESHOLD, ropePosition + pullPower);

        const wonByStreak = nextStreak >= WIN_STREAK_TARGET;
        const wonByRope = Math.abs(rawNextRope) >= WIN_THRESHOLD;
        const nextRope = wonByStreak
          ? teamId === 'teamA'
            ? -WIN_THRESHOLD
            : WIN_THRESHOLD
          : rawNextRope;

        const updatedTeam: TeamState = {
          ...targetTeam,
          score: targetTeam.score + pointsAwarded,
          correctCount: targetTeam.correctCount + 1,
          streak: nextStreak,
          maxStreak: Math.max(targetTeam.maxStreak, nextStreak),
          pulls: targetTeam.pulls + 1,
          currentIndex: targetTeam.currentIndex + 1,
          lastFeedback: {
            isCorrect: true,
            message: wonByStreak
              ? `MENANG! 5 Jawaban Benar Berturut-Turut (+${pointsAwarded} poin)`
              : nextStreak >= 3
                ? `Benar! Kombo ${nextStreak}/5 · Tarikan Kuat +${pointsAwarded} poin`
                : `Benar! (${nextStreak}/5 berturut) · Tarik tambang +${pointsAwarded} poin`,
            selectedIndex: optionIndex,
            correctIndex: currentQuestion.correctIndex,
            timestamp: now,
          },
        };

        if (teamId === 'teamA') setTeamA(updatedTeam);
        else setTeamB(updatedTeam);

        setRopePosition(nextRope);
        setLastPullTeam(teamId);
        setLastPullId((id) => id + 1);

        setAnswerLog((prev) => [
          {
            id: `log-${now}-${teamId}`,
            teamId,
            teamName: targetTeam.name,
            question: currentQuestion,
            selectedIndex: optionIndex,
            isCorrect: true,
            pointsAwarded,
            timestamp: now,
          },
          ...prev,
        ]);

        // Menang jika 5 jawaban benar berturut-turut ATAU mencapai garis menang (-100 / +100)
        if (wonByStreak || wonByRope) {
          soundFX.playVictoryFanfare();
          const finalA = teamId === 'teamA' ? updatedTeam : teamA;
          const finalB = teamId === 'teamB' ? updatedTeam : teamB;
          setForcedWinner(teamId);
          setWinReason(wonByStreak ? 'streak5' : 'rope');
          saveMatchRecord(nextRope, finalA, finalB, teamId);
          setPhase('GAME_OVER');
        }
      } else {
        soundFX.playWrongStumble();

        const updatedTeam: TeamState = {
          ...targetTeam,
          wrongCount: targetTeam.wrongCount + 1,
          streak: 0,
          currentIndex: targetTeam.currentIndex + 1,
          cooldownUntil: now + 1100,
          lastFeedback: {
            isCorrect: false,
            message: `Kurang tepat! Kunci: ${['A', 'B', 'C', 'D'][currentQuestion.correctIndex]} (${currentQuestion.options[currentQuestion.correctIndex].slice(0, 36)}...)`,
            selectedIndex: optionIndex,
            correctIndex: currentQuestion.correctIndex,
            timestamp: now,
          },
        };

        if (teamId === 'teamA') setTeamA(updatedTeam);
        else setTeamB(updatedTeam);

        setAnswerLog((prev) => [
          {
            id: `log-${now}-${teamId}`,
            teamId,
            teamName: targetTeam.name,
            question: currentQuestion,
            selectedIndex: optionIndex,
            isCorrect: false,
            pointsAwarded: 0,
            timestamp: now,
          },
          ...prev,
        ]);
      }
    },
    [phase, teamA, teamB, ropePosition, saveMatchRecord]
  );

  // Dukungan keyboard simultan untuk 2 tim (1-4 untuk Tim A, 7-0 untuk Tim B)
  useEffect(() => {
    if (phase !== 'PLAYING' || astraOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const mapA: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3 };
      const mapB: Record<string, number> = { '7': 0, '8': 1, '9': 2, '0': 3 };

      if (e.key in mapA) {
        e.preventDefault();
        handleAnswer('teamA', mapA[e.key]);
      } else if (e.key in mapB) {
        e.preventDefault();
        handleAnswer('teamB', mapB[e.key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, astraOpen, handleAnswer]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundFX.setMuted(next);
    if (!next) {
      musicEngine.unlockAndStart();
      soundFX.playClick();
    }
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    if (next) {
      musicEngine.unlockAndStart();
    }
    soundFX.playClick();
  };

  const handleAskAstraHint = (team: TeamState) => {
    const q = team.deck[team.currentIndex % team.deck.length];
    if (!q) return;
    setAstraContextQuestion(q.prompt);
    setAstraPendingPrompt(
      `Berikan petunjuk budaya (clue) tanpa langsung menyebut huruf jawabannya untuk soal ${q.branch} (${q.region}) ini: "${q.prompt}"`
    );
    setAstraOpen(true);
  };

  const handleAskAstraAboutLog = (log: AnswerLogItem) => {
    setAstraContextQuestion(log.question.prompt);
    setAstraPendingPrompt(
      `Jelaskan secara ringkas mengapa jawaban yang benar adalah "${log.question.options[log.question.correctIndex]}" untuk soal: "${log.question.prompt}"`
    );
    setAstraOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100">
      {/* Top Bar Contract: 3 zones, single line controls */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0F172A]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setPhase('SETUP');
            }}
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            NUSA-ART
          </button>

          {/* Zone 2: Clean single-line nav links */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setPhase('SETUP');
              }}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pilih Daerah
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setSourceMode('pdf_only');
                setSelectedRegion('Semua Nusantara');
                setSelectedDifficulty('Semua Level');
                setPhase('SETUP');
              }}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              15 Soal PDF
            </button>
            <button
              type="button"
              onClick={handleToggleMusic}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Music
                className={`h-4 w-4 ${!muted && musicEnabled ? 'text-amber-400' : 'text-slate-500'}`}
              />
              {!muted && musicEnabled ? 'Musik Aktif' : 'Musik Mati'}
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
              {muted ? 'Suara Mati' : 'Suara Aktif'}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Astra AI Mentor Mode) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                soundFX.playAstraChime();
                setAstraOpen(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <AudioLines className="h-4 w-4" aria-hidden="true" />
              Mode Astra AI
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {phase === 'SETUP' && (
          <div className="space-y-6">
            {/* Hero Intro + Match Configurator */}
            <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/90 p-6 lg:col-span-7">
                <div>
                  <p className="text-xs font-semibold text-amber-400">
                    Seni Budaya SMP/MTs (Kelas 7, 8 & 9) · 2 Tim Simultan
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-white sm:text-4xl [text-wrap:balance]">
                    Penjaga Warisan Seni Nusantara
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                    Pertarungan Tarik Tambang kuis Seni Rupa, Musik, Tari, dan Teater Nusantara.
                    Kedua tim memiliki panel soal masing-masing sehingga tidak bertabrakan dan
                    tidak perlu saling menunggu—siapa cepat menjawab benar, langsung menarik tali!
                  </p>
                </div>

                {/* Team Names & Source Mode */}
                <div className="mt-6 space-y-4 border-t border-slate-800 pt-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="teamAInput" className="mb-1.5 block text-xs font-semibold text-rose-300">
                        Nama Tim Kiri (Merah)
                      </label>
                      <input
                        id="teamAInput"
                        type="text"
                        value={teamAName}
                        onChange={(e) => setTeamAName(e.target.value)}
                        maxLength={24}
                        className="h-11 w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-sm font-medium text-white focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="teamBInput" className="mb-1.5 block text-xs font-semibold text-sky-300">
                        Nama Tim Kanan (Biru)
                      </label>
                      <input
                        id="teamBInput"
                        type="text"
                        value={teamBName}
                        onChange={(e) => setTeamBName(e.target.value)}
                        maxLength={24}
                        className="h-11 w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-sm font-medium text-white focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Filter Tingkat Kesulitan, Cabang Seni, dan Sumber Soal */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Paket Soal
                      </span>
                      <div className="flex rounded-xl border border-slate-700 bg-slate-950 p-1">
                        <button
                          type="button"
                          onClick={() => setSourceMode('all')}
                          className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            sourceMode === 'all'
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          Semua ({QUESTION_BANK.length + extraAiQuestions.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSourceMode('pdf_only')}
                          className={`flex-1 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            sourceMode === 'pdf_only'
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          PDF Resmi (15)
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="diffSelect" className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Tingkat Kesulitan
                      </label>
                      <select
                        id="diffSelect"
                        value={selectedDifficulty}
                        onChange={(e) => setSelectedDifficulty(e.target.value as DifficultyLevel)}
                        className="h-11 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 text-sm font-medium text-white focus:border-amber-400 focus:outline-none"
                      >
                        {DIFFICULTY_OPTIONS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="branchSelect" className="mb-1.5 block text-xs font-semibold text-slate-300">
                        Cabang Seni
                      </label>
                      <select
                        id="branchSelect"
                        value={selectedBranch}
                        onChange={(e) =>
                          setSelectedBranch(e.target.value as ArtBranch | 'Semua Cabang')
                        }
                        className="h-11 w-full rounded-xl border border-slate-700 bg-slate-800 px-3 text-sm font-medium text-white focus:border-amber-400 focus:outline-none"
                      >
                        {BRANCH_OPTIONS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Launch Card & Rules */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/90 p-6 lg:col-span-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    Ringkasan Arena Siap Tarik
                  </h2>
                  <div className="mt-4 space-y-2.5 text-sm text-slate-300">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Wilayah Budaya</span>
                      <span className="font-semibold text-amber-300">{selectedRegion}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Tingkat Kesulitan</span>
                      <span className="font-semibold text-white">{selectedDifficulty}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Cabang Seni</span>
                      <span className="font-semibold text-white">{selectedBranch}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Soal Cocok Filter</span>
                      <span className="font-mono-num font-bold text-emerald-400">
                        {activePool.length} soal
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">Syarat Menang Cepat</span>
                      <span className="font-semibold text-amber-300">5 Benar Berturut-Turut</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="durationSelect" className="text-slate-400">
                        Durasi Pertandingan
                      </label>
                      <select
                        id="durationSelect"
                        value={matchDuration}
                        onChange={(e) => setMatchDuration(Number(e.target.value))}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        <option value={90}>1,5 Menit</option>
                        <option value={120}>2 Menit</option>
                        <option value={180}>3 Menit</option>
                      </select>
                    </div>
                  </div>

                  {activePool.length < 6 && (
                    <p className="mt-3 text-xs text-amber-300">
                      Filter ini memiliki {activePool.length} soal spesifik. Agar tidak bertabrakan,
                      sistem otomatis melengkapinya dengan soal Nusantara terkait (atau minta Astra AI
                      membuat soal baru).
                    </p>
                  )}
                </div>

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    onClick={startGame}
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-base font-bold text-slate-950 shadow-lg transition-colors hover:bg-amber-400 cursor-pointer"
                  >
                    <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                    Mulai Tarik Tambang
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playAstraChime();
                      setAstraOpen(true);
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" />
                    Belajar Bareng Astra AI Sebelum Main
                  </button>
                </div>
              </div>
            </section>

            {/* Interactive Map Picker */}
            <IndonesiaRegionMap
              selectedRegion={selectedRegion}
              onSelectRegion={(r) => {
                soundFX.playClick();
                setSelectedRegion(r);
              }}
              questionCounts={regionQuestionCounts}
            />

            {/* Match History Section (if played before) */}
            {matchHistory.length > 0 && (
              <section className="rounded-2xl border border-slate-700/70 bg-slate-900/90 p-5">
                <div className="mb-3 flex items-center gap-2">
                  <History className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-white">Riwayat Pertandingan Terakhir</h3>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {matchHistory.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs"
                    >
                      <div className="flex items-center justify-between text-slate-400">
                        <span>{m.region}</span>
                        <span className="font-mono-num">{m.playedAt}</span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between font-bold text-white">
                        <span className="truncate text-rose-300">
                          {m.teamAName} ({m.teamAScore})
                        </span>
                        <span className="mx-2 text-slate-500">vs</span>
                        <span className="truncate text-sky-300">
                          {m.teamBName} ({m.teamBScore})
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-amber-300">
                        Pemenang:{' '}
                        {m.winner === 'draw'
                          ? 'Seri'
                          : m.winner === 'teamA'
                            ? m.teamAName
                            : m.teamBName}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {(phase === 'COUNTDOWN' || phase === 'PLAYING' || phase === 'GAME_OVER') && (
          <div className="space-y-5">
            {/* Active Game Action Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-semibold text-amber-300">{selectedRegion}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedDifficulty}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedBranch}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleMusic}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap cursor-pointer md:hidden"
                >
                  <Music className={`h-3.5 w-3.5 ${!muted && musicEnabled ? 'text-amber-400' : 'text-slate-500'}`} />
                  {!muted && musicEnabled ? 'Musik' : 'Bisu'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap cursor-pointer md:hidden"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {muted ? 'Mati' : 'Suara'}
                </button>
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Ulang Ronde
                </button>
              </div>
            </div>

            {/* 2D Tug-of-War Arena */}
            <TugOfWarArena
              ropePosition={ropePosition}
              teamAName={teamA.name}
              teamBName={teamB.name}
              teamAScore={teamA.score}
              teamBScore={teamB.score}
              teamAStreak={teamA.streak}
              teamBStreak={teamB.streak}
              lastPullTeam={lastPullTeam}
              lastPullId={lastPullId}
              timeLeft={timeLeft}
              winThreshold={WIN_THRESHOLD}
            />

            {/* Dual Simultaneous Question Panels — Never Collide or Wait */}
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <TeamQuizPanel
                team={teamA}
                side="left"
                disabled={phase !== 'PLAYING'}
                onAnswer={handleAnswer}
                onAskAstraHint={handleAskAstraHint}
              />
              <TeamQuizPanel
                team={teamB}
                side="right"
                disabled={phase !== 'PLAYING'}
                onAnswer={handleAnswer}
                onAskAstraHint={handleAskAstraHint}
              />
            </section>
          </div>
        )}
      </main>

      {/* Countdown Overlay */}
      {phase === 'COUNTDOWN' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
          <div className="text-center">
            <p className="text-sm font-semibold text-amber-300">
              {teamA.name} vs {teamB.name}
            </p>
            <div className="mt-2 font-display text-7xl font-bold text-white sm:text-8xl">
              {countdownVal > 0 ? countdownVal : 'TARIK!'}
            </div>
            <p className="mt-3 text-xs text-slate-300">
              Jawab secepat mungkin di panel masing-masing untuk menarik tali tambang!
            </p>
          </div>
        </div>
      )}

      {/* Post-Game Summary & Review */}
      {phase === 'GAME_OVER' && (
        <GameSummaryModal
          teamA={teamA}
          teamB={teamB}
          ropePosition={ropePosition}
          forcedWinner={forcedWinner}
          winReason={winReason}
          answerLog={answerLog}
          onPlayAgain={startGame}
          onBackToSetup={() => setPhase('SETUP')}
          onAskAstraAboutQuestion={handleAskAstraAboutLog}
        />
      )}

      {/* Astra AI Live Mentor Drawer */}
      <AstraMentorPanel
        isOpen={astraOpen}
        onClose={() => setAstraOpen(false)}
        region={selectedRegion}
        difficulty={selectedDifficulty}
        branch={selectedBranch}
        pendingPrompt={astraPendingPrompt}
        onClearPendingPrompt={() => setAstraPendingPrompt(null)}
        activeContextQuestion={astraContextQuestion}
        onAddGeneratedQuestions={(qs) => setExtraAiQuestions((prev) => [...prev, ...qs])}
      />
    </div>
  );
}
