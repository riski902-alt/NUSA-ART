import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Astra AI Mentor — Live conversational tutoring for SMP/MTs Seni Budaya
  app.post('/api/astra/chat', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(500).json({
          error: 'GEMINI_API_KEY belum terkonfigurasi di server. Periksa panel Settings > Secrets.',
        });
        return;
      }

      const { message, history, context } = req.body as {
        message: string;
        history?: Array<{ role: 'user' | 'model'; text: string }>;
        context?: {
          region?: string;
          difficulty?: string;
          activeQuestion?: string;
          branch?: string;
        };
      };

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Pesan untuk Astra AI tidak boleh kosong.' });
        return;
      }

      const systemInstruction = `Kamu adalah "Astra AI Mentor" dalam game edukasi NUSA-ART (Penjaga Warisan Seni Nusantara) untuk siswa SMP/MTs (Kelas 7, 8, dan 9).
Kepribadian & Gaya Bicara (Gaya Astra Live):
- Ramah, antusias, cerdas, ringkas (maksimal 2-4 kalimat per jawaban kecuali diminta rinci), mudah dipahami siswa SMP/MTs.
- Gunakan Bahasa Indonesia yang natural dan edukatif.
- Kuasai 4 cabang Seni Budaya Nusantara: Seni Rupa (batik, ragam hias, ukir kayu, seni murni/terapan), Seni Musik (gamelan pelog/slendro, sasando, kecapi, kendang, unisono), Seni Tari (Tari Saman, Pendet, Legong, seledet, Pakarena, tari pesisir vs keraton), dan Seni Teater (Lenong, Ketoprak, Ludruk, Randai, pencak silat, artikulasi).
- Jika siswa bertanya tentang soal yang sedang aktif, jangan langsung membocorkan huruf jawaban (A/B/C/D) jika permainan sedang berlangsung—berikan petunjuk budaya (clue) yang memancing logika siswa. Jika siswa meminta penjelasan penuh setelah menjawab, jelaskan alasannya dengan jelas.
Konteks saat ini:
- Daerah dipilih: ${context?.region || 'Seluruh Nusantara'}
- Tingkat kesulitan: ${context?.difficulty || 'Campuran'}
- Cabang seni: ${context?.branch || 'Semua Cabang'}
${context?.activeQuestion ? `- Konteks soal aktif: ${context.activeQuestion}` : ''}`;

      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
        history: (history || []).slice(-8).map((item) => ({
          role: item.role,
          parts: [{ text: item.text }],
        })),
      });

      const response = await chat.sendMessage({ message });
      res.json({ reply: response.text || 'Maaf, Astra sedang menyimak ulang. Coba ulangi pertanyaanmu ya!' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan pada Astra AI.';
      console.error('Astra chat error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Astra AI Quick Cultural Explanation for a specific question
  app.post('/api/astra/explain', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(500).json({
          error: 'GEMINI_API_KEY belum terkonfigurasi di server.',
        });
        return;
      }

      const { question, correctAnswer, region, branch, mode } = req.body as {
        question: string;
        correctAnswer: string;
        region: string;
        branch: string;
        mode: 'clue' | 'explain';
      };

      const prompt =
        mode === 'clue'
          ? `Siswa SMP sedang bertanding kuis tarik tambang Seni Budaya (${branch}, daerah ${region}). Soal: "${question}". Berikan 1 petunjuk singkat (maksimal 2 kalimat) tanpa menyebut langsung kata kunci jawabannya secara gamblang, agar siswa bisa menalar!`
          : `Berikan penjelasan singkat (maksimal 3 kalimat) mengapa "${correctAnswer}" adalah jawaban yang tepat untuk soal Seni Budaya SMP (${branch}, daerah ${region}): "${question}". Sertakan 1 fakta unik budaya Nusantara yang mudah diingat.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Kamu adalah Astra AI Mentor Seni Budaya SMP/MTs Nusantara. Jawab ringkas, akurat, dan memotivasi.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({ text: response.text || '' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal menghubungi Astra AI.';
      console.error('Astra explain error:', message);
      res.status(500).json({ error: message });
    }
  });

  // Astra AI Dynamic Regional Question Generator (optional bonus rounds)
  app.post('/api/astra/generate-questions', async (req, res) => {
    try {
      const ai = getAiClient();
      if (!ai) {
        res.status(500).json({
          error: 'GEMINI_API_KEY belum terkonfigurasi di server.',
        });
        return;
      }

      const { region, difficulty, branch, count = 4 } = req.body as {
        region: string;
        difficulty: string;
        branch: string;
        count?: number;
      };

      const safeCount = Math.min(Math.max(Number(count) || 4, 2), 8);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Buatkan ${safeCount} soal pilihan ganda Seni Budaya jenjang SMP/MTs (Kelas 7-9) yang akurat secara budaya Indonesia.
Filter target:
- Daerah: ${region}
- Tingkat kesulitan: ${difficulty}
- Cabang seni: ${branch}
Pastikan setiap soal memiliki 4 pilihan jawaban (A, B, C, D), hanya 1 jawaban benar (correctIndex 0-3), serta penjelasan singkat yang mendidik.`,
        config: {
          systemInstruction:
            'Kamu adalah penyusun soal Evaluasi Seni Budaya SMP/MTs Kurikulum Merdeka & Nusantara. Pastikan fakta budaya akurat (tidak mengarang nama daerah atau karya seni).',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING, description: 'Teks pertanyaan pilihan ganda.' },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Tepat 4 opsi jawaban tanpa awalan huruf A/B/C/D.',
                },
                correctIndex: { type: Type.INTEGER, description: 'Indeks jawaban benar 0 sampai 3.' },
                branch: { type: Type.STRING, description: 'Salah satu dari: Seni Rupa, Seni Musik, Seni Tari, Seni Teater.' },
                region: { type: Type.STRING, description: 'Nama daerah/provinsi asal budaya di Indonesia.' },
                explanation: { type: Type.STRING, description: 'Pembahasan singkat untuk siswa SMP.' },
              },
              required: ['prompt', 'options', 'correctIndex', 'branch', 'region', 'explanation'],
            },
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim());
      res.json({ questions: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal membuat soal tambahan.';
      console.error('Astra generate error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NUSA-ART server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
