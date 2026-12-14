export type ArtBranch = 'Seni Rupa' | 'Seni Musik' | 'Seni Tari' | 'Seni Teater';

export type RegionId =
  | 'Semua Nusantara'
  | 'Sumatera'
  | 'Jawa'
  | 'Bali & Nusa Tenggara'
  | 'Kalimantan'
  | 'Sulawesi'
  | 'Maluku & Papua';

export type DifficultyLevel = 'Semua Level' | 'Mudah' | 'Sedang' | 'Sulit';

export type QuestionSourceMode = 'all' | 'pdf_only';

export interface QuizQuestion {
  id: string;
  pdfNumber?: number;
  isOfficialPdf: boolean;
  branch: ArtBranch;
  region: Exclude<RegionId, 'Semua Nusantara'> | 'Nusantara Umum';
  regionGroup: Exclude<RegionId, 'Semua Nusantara'>;
  difficulty: Exclude<DifficultyLevel, 'Semua Level'>;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  culturalNote: string;
}

export type GamePhase = 'SETUP' | 'COUNTDOWN' | 'PLAYING' | 'GAME_OVER';

export interface TeamState {
  id: 'teamA' | 'teamB';
  name: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  maxStreak: number;
  pulls: number;
  deck: QuizQuestion[];
  currentIndex: number;
  cooldownUntil: number;
  lastFeedback: {
    isCorrect: boolean;
    message: string;
    selectedIndex: number;
    correctIndex: number;
    timestamp: number;
  } | null;
}

export interface AnswerLogItem {
  id: string;
  teamId: 'teamA' | 'teamB';
  teamName: string;
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
  pointsAwarded: number;
  timestamp: number;
}

export interface MatchRecord {
  id: string;
  playedAt: string;
  winner: 'teamA' | 'teamB' | 'draw';
  teamAName: string;
  teamBName: string;
  teamAScore: number;
  teamBScore: number;
  region: RegionId;
  difficulty: DifficultyLevel;
}
