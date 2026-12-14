import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  BookOpen,
  Mic,
  MicOff,
  PlusCircle,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ArtBranch, DifficultyLevel, QuizQuestion, RegionId } from '../types/game';
import { soundFX } from '../utils/soundEffects';

interface AstraMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface AstraMentorPanelProps {
  isOpen: boolean;
  onClose: () => void;
  region: RegionId;
  difficulty: DifficultyLevel;
  branch: ArtBranch | 'Semua Cabang';
  pendingPrompt: string | null;
  onClearPendingPrompt: () => void;
  activeContextQuestion?: string;
  onAddGeneratedQuestions: (questions: QuizQuestion[]) => void;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export const AstraMentorPanel: React.FC<AstraMentorPanelProps> = ({
  isOpen,
  onClose,
  region,
  difficulty,
  branch,
  pendingPrompt,
  onClearPendingPrompt,
  activeContextQuestion,
  onAddGeneratedQuestions,
}) => {
  const [messages, setMessages] = useState<AstraMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Halo Penjaga Budaya! Saya Astra AI Mentor. Tanyakan apa saja tentang Seni Rupa, Musik, Tari, atau Teater Nusantara, atau minta petunjuk saat bertanding.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatingQuiz, setGeneratingQuiz] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [voiceSpeakEnabled, setVoiceSpeakEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const listEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!isOpen && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [isOpen]);

  const speakText = (text: string) => {
    if (!voiceSpeakEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 1.05;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: AstraMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/astra/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          context: {
            region,
            difficulty,
            branch,
            activeQuestion: activeContextQuestion,
          },
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Mode Astra AI memerlukan server backend Node.js (tidak tersedia pada hosting statis GitHub Pages). Game Tarik Tambang, seluruh soal Nusantara, musik, dan efek suara tetap berjalan normal.'
        );
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal terhubung ke Astra AI Mentor.');
      }

      const aiMsg: AstraMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.reply,
      };
      setMessages((prev) => [...prev, aiMsg]);
      speakText(data.reply);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi Astra AI.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      soundFX.playAstraChime();
      sendMessage(pendingPrompt);
      onClearPendingPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingPrompt]);

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      setErrorMsg('Browser ini belum mendukung pengenalan suara mikrofon. Silakan ketik pertanyaan Anda.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    setErrorMsg(null);
    const rec = new Recognition();
    rec.lang = 'id-ID';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript;
      if (transcript) {
        sendMessage(transcript);
      }
    };
    rec.onerror = () => {
      setIsListening(false);
    };
    rec.onend = () => {
      setIsListening(false);
    };
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const handleGenerateBonusQuestions = async () => {
    if (generatingQuiz) return;
    setGeneratingQuiz(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/astra/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          region,
          difficulty,
          branch,
          count: 4,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Pembuatan soal AI memerlukan server backend Node.js. Gunakan paket soal bawaan Nusantara dan 15 Soal Resmi PDF yang sudah tersedia.'
        );
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat soal bonus.');
      }

      const rawList = Array.isArray(data.questions) ? data.questions : [];
      const regionGroupFallback =
        region === 'Semua Nusantara' ? 'Jawa' : region;
      const diffFallback =
        difficulty === 'Semua Level' ? 'Sedang' : difficulty;

      const formatted: QuizQuestion[] = rawList.map(
        (
          item: {
            prompt: string;
            options: string[];
            correctIndex: number;
            branch: ArtBranch;
            region: string;
            explanation: string;
          },
          idx: number
        ) => ({
          id: `astra-${Date.now()}-${idx}`,
          isOfficialPdf: false,
          branch: (['Seni Rupa', 'Seni Musik', 'Seni Tari', 'Seni Teater'].includes(item.branch)
            ? item.branch
            : 'Seni Rupa') as ArtBranch,
          region: regionGroupFallback,
          regionGroup: regionGroupFallback,
          difficulty: diffFallback,
          prompt: item.prompt,
          options: [
            item.options[0] || 'Pilihan A',
            item.options[1] || 'Pilihan B',
            item.options[2] || 'Pilihan C',
            item.options[3] || 'Pilihan D',
          ],
          correctIndex: Math.min(3, Math.max(0, Number(item.correctIndex) || 0)) as 0 | 1 | 2 | 3,
          explanation: item.explanation || '',
          culturalNote: `Soal pengayaan daerah ${item.region || regionGroupFallback} oleh Astra AI.`,
        })
      );

      if (formatted.length > 0) {
        onAddGeneratedQuestions(formatted);
        soundFX.playAstraChime();
        setMessages((prev) => [
          ...prev,
          {
            id: `gen-${Date.now()}`,
            role: 'model',
            text: `Berhasil! ${formatted.length} soal baru bertema ${region} (${difficulty}) telah ditambahkan ke bank soal pertandingan.`,
          },
        ]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat soal bonus.';
      setErrorMsg(msg);
    } finally {
      setGeneratingQuiz(false);
    }
  };

  if (!isOpen) return null;

  const quickPrompts = [
    'Apa perbedaan batik pesisiran dan batik keraton?',
    'Jelaskan laras gamelan Pelog dan Slendro!',
    'Mengapa Tari Saman memakai iringan internal?',
    'Apa arti stilasi dan artikulasi dalam seni?',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Astra AI Mentor Mode"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-900 shadow-2xl">
        {/* Top Astra Live Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <AudioLines className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Astra AI Mentor</h2>
              <p className="text-xs text-slate-400">
                Pendamping Seni Budaya · {region}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (voiceSpeakEnabled && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                }
                setVoiceSpeakEnabled((v) => !v);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
              title={voiceSpeakEnabled ? 'Matikan suara Astra' : 'Aktifkan suara Astra'}
              aria-label={voiceSpeakEnabled ? 'Matikan suara Astra' : 'Aktifkan suara Astra'}
            >
              {voiceSpeakEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
              aria-label="Tutup Astra AI Mentor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Astra Live Waveform Bar */}
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-950/50 px-5 py-3">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
              <span
                key={bar}
                className={`inline-block h-5 w-1 rounded-full bg-amber-400 transition-transform ${
                  loading || isSpeaking || isListening ? 'animate-astra-bar' : 'scale-y-30 opacity-40'
                }`}
                style={{ animationDelay: `${bar * 90}ms` }}
              />
            ))}
            <span className="ml-2 text-xs font-medium text-slate-300">
              {isListening
                ? 'Mendengarkan suaramu...'
                : loading
                  ? 'Astra sedang berpikir...'
                  : isSpeaking
                    ? 'Astra sedang menjelaskan...'
                    : 'Siap membantu belajar & kuis'}
            </span>
          </div>

          <button
            type="button"
            disabled={generatingQuiz}
            onClick={handleGenerateBonusQuestions}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {generatingQuiz ? 'Membuat Soal...' : '+4 Soal AI'}
          </button>
        </div>

        {/* Conversation Feed */}
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-sky-600 text-white'
                    : 'border border-slate-700/80 bg-slate-800/90 text-slate-100'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-slate-700/80 bg-slate-800/80 px-4 py-2.5 text-xs text-slate-400">
                Menyusun penjelasan budaya...
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Quick Topic Prompts */}
        <div className="border-t border-slate-800/80 bg-slate-950/40 px-5 py-2.5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Topik Cepat SMP/MTs:</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-400/60 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        {/* Input & Voice Controls */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex items-center gap-2 border-t border-slate-800 bg-slate-950 px-4 py-3"
        >
          <button
            type="button"
            onClick={toggleVoiceInput}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isListening
                ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            title="Bicara ke Astra AI (Mikrofon)"
            aria-label="Bicara ke Astra AI"
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanya materi seni budaya..."
            className="h-11 flex-1 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
            aria-label="Kirim pesan ke Astra AI"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
