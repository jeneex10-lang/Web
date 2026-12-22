import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const SCHOOL_CONTEXT = `
Official verified information about Shri Barvala Baval Primary School (શ્રી બરવાળા બાવળ પ્રાથમિક શાળા):
- UDISE Code: 24130700801 | Academic Year: 2026-27
- Location: Block Kukavav (Vadiya), District Amreli, Gujarat, India
- Medium & Grades: Gujarati Medium, Balvatika to Standard 8, under GCERT and recognized in School of Excellence (SoE).
- Creator credit for this web portal: Made by Jenish.
- AIF DEEPSHALA Program: Operated with American India Foundation (AIF) for Standards 6 to 8, featuring student tablets, interactive smart boards, and STEAM learning. Cluster Coordinator: Niraj Sheladiya.
- Recent Major Achievement (19 Dec 2026, Abtak Evening Daily, Saurashtra Edition, Page 4; Reporter: Mahir Sumra Vadiya):
  Secured 1st Place at the Taluka-level Maths-Science Fair (Section 3) and selected for the Amreli District level exhibition.
  Young Scientists: Chauhan Anjal Pankajbhai (ચૌહાણ અંજલ પંકજભાઈ) and Padaya Jenish Ravjibhai (પડાયા જેનીષ રવજીભાઈ).
  Guiding Teacher: Shukla Vrundaben V. (શુક્લ વૃંદાબેન વી.).
- Teaching Faculty (AY 2026-27 UDISE+ record, 7 permanent regular staff — never reveal phone or Aadhaar numbers):
  1. Makavana Jyotsanaben R. (TP61749646) — Primary (1-5), All subjects, Graduate, B.Ed., First Joined 08/01/2000, Present School 01/12/2026.
  2. Mathukiya Alpesh Chandubhai (TP21354442) — Upper Primary (6-8), Social studies, Post Graduate, B.Ed., First Joined 28/03/2017, Present School 20/12/2024.
  3. Pandya Hardik M. (TP18621113) — Upper Primary (6-8), Sanskrit, Post Graduate, B.Ed., First Joined 27/03/2017, Present School 01/05/2025.
  4. Rakholiya Ritaben C. (TP41590607) — Primary (1-5), All subjects, Secondary, 2+ yr basic teacher training diploma, First Joined 06/11/1998, Present School 16/06/2026.
  5. Shukla Vrundaben V. (TP11961350) — Upper Primary (6-8), Mathematics, Graduate, B.Ed., First Joined & Present School 24/08/2013. Guiding teacher for 2026 Taluka Maths-Science Fair 1st Place team.
  6. Sonrat Priti Amrutlal (TR60639301) — Primary (1-5), Vidhya Sahayak, All subjects, Post Graduate, 2+ yr basic teacher training diploma, First Joined & Present School 18/07/2025.
  7. Vora Dinesh Kumar M. (TR79608716) — Primary (1-5), All subjects, Secondary, 2+ yr basic teacher training diploma, First Joined 17/11/1997, Present School 23/07/2003.
- Facilities on campus: Green garden/lawn, interlocked playground & courtyard, Kumari Neha Prarthna Mandir (assembly hall), Hanumanji Mandir, Balvatika room, interactive smart classrooms, computer laboratory, and awards display shelf (GCERT/DIET Maths-Science-Environment trophy, Global School Award, Best School for Futuristic Education Award, State Examination Board certificate).
`.trim();

app.post('/api/ask', async (req, res) => {
  const question = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
  const lang = req.body?.lang === 'gu' ? 'gu' : 'en';

  if (!question || question.length > 500) {
    res.status(400).json({ error: lang === 'gu' ? 'કૃપા કરીને માન્ય પ્રશ્ન લખો (૫૦૦ અક્ષરો સુધી).' : 'Please enter a valid question (up to 500 characters).' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error:
        lang === 'gu'
          ? 'આ સુવિધા માટે Gemini API કી સેટ કરેલી નથી.'
          : 'The knowledge search service is currently unavailable because the API key is not configured.',
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const systemInstruction = [
      'You are the helpful, accurate educational guide for Shri Barvala Baval Primary School (Kukavav, Amreli, Gujarat).',
      'Answer student, parent, and visitor questions clearly, warmly, and concisely (3 to 6 short sentences or brief plain bullet lines).',
      'When answering about the school, rely strictly on the verified school context below. For general science, math, history, or web questions, use Google Search grounding to give accurate, age-appropriate answers for primary school students.',
      lang === 'gu'
        ? 'Respond primarily in natural, clear Gujarati script unless the user explicitly writes in English.'
        : 'Respond clearly in English unless the user explicitly writes in Gujarati.',
      'Never invent private phone numbers, Aadhaar details, exam scores, or unverified school statistics.',
      '',
      SCHOOL_CONTEXT,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: question,
      system_instruction: systemInstruction,
      tools: [{ type: 'google_search' }],
      store: false,
    });

    const sourcesMap = new Map<string, { url: string; title: string }>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url && !sourcesMap.has(ann.url)) {
                sourcesMap.set(ann.url, {
                  url: ann.url,
                  title: ann.title || ann.url,
                });
              }
            }
          }
        }
      }
    }

    res.json({
      answer: interaction.output_text?.trim() || (lang === 'gu' ? 'કોઈ જવાબ મળ્યો નથી. ફરી પ્રયાસ કરો.' : 'No answer returned. Please try again.'),
      sources: Array.from(sourcesMap.values()).slice(0, 6),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upstream search error';
    console.error('[/api/ask] error:', message);
    res.status(502).json({
      error:
        lang === 'gu'
          ? 'અત્યારે જવાબ મેળવવામાં મુશ્કેલી આવી છે. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.'
          : 'Unable to complete the search right now. Please try again in a moment.',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
