/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { Language, SCHOOL_INFO, SPHERE_SHOTS } from './data/schoolData';
import { SphereStage } from './components/SphereStage';
import { ActivePanel, SchoolPanels } from './components/SchoolPanels';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [decodedCount, setDecodedCount] = useState(0);
  const [splashOut, setSplashOut] = useState(false);
  const [splashGone, setSplashGone] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const [gridView, setGridView] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [listening, setListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  const totalAssets = SPHERE_SHOTS.length;
  const progress = Math.min(1, decodedCount / totalAssets);

  // Splash lifecycle: fade out once photos decode or after a short ceiling
  useEffect(() => {
    if (splashOut) return;
    if (decodedCount >= Math.min(totalAssets, 8)) {
      const t = window.setTimeout(() => setSplashOut(true), 420);
      return () => window.clearTimeout(t);
    }
  }, [decodedCount, totalAssets, splashOut]);

  useEffect(() => {
    const backstop = window.setTimeout(() => setSplashOut(true), 1750);
    return () => window.clearTimeout(backstop);
  }, []);

  useEffect(() => {
    if (!splashOut) return;
    document.body.classList.add('revealed');
    setRevealed(true);
    const rm = window.setTimeout(() => setSplashGone(true), 650);
    return () => window.clearTimeout(rm);
  }, [splashOut]);

  // Custom blend-mode cursor for desktop pointers
  useEffect(() => {
    const dot = dotRef.current;
    if (!dot || window.matchMedia('(pointer: coarse)').matches) return;

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const hot =
        e.target instanceof Element &&
        !!e.target.closest('.sphere-card, a, button, #grid figure, tr');
      dot.classList.toggle('wide', hot);
    };

    const tick = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      dot.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(
        1
      )}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Global Esc handling for menu & grid
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (menuOpen) setMenuOpen(false);
      else if (gridView && !activePanel && !lightboxOpen) setGridView(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, gridView, activePanel, lightboxOpen]);

  const handleImageDecoded = useCallback(() => {
    setDecodedCount((c) => c + 1);
  }, []);

  const openPanel = useCallback((panel: ActivePanel) => {
    setMenuOpen(false);
    setActivePanel(panel);
    if (panel === 'knowledge') {
      window.setTimeout(() => searchInputRef.current?.focus(), 200);
    }
  }, []);

  const goHomeSphere = useCallback(() => {
    setMenuOpen(false);
    setActivePanel(null);
    setGridView(false);
  }, []);

  const handleVoiceCommand = useCallback(
    (raw: string) => {
      const text = raw.toLowerCase().trim();
      if (!text) return;

      if (text.includes('gujarati') || text.includes('ગુજરાતી')) {
        setLang('gu');
        setVoiceFeedback('ભાષા ગુજરાતી પસંદ કરવામાં આવી.');
        return;
      }
      if (text.includes('english') || text.includes('અંગ્રેજી')) {
        setLang('en');
        setVoiceFeedback('Switched language to English.');
        return;
      }
      if (
        text.includes('achieve') ||
        text.includes('award') ||
        text.includes('news') ||
        text.includes('fair') ||
        text.includes('સિદ્ધિ') ||
        text.includes('સમાચાર')
      ) {
        openPanel('achievements');
        setVoiceFeedback(lang === 'gu' ? 'સિદ્ધિઓ વિભાગ ખોલ્યો.' : 'Opened Press & Awards.');
        return;
      }
      if (
        text.includes('deep') ||
        text.includes('steam') ||
        text.includes('smart') ||
        text.includes('દીપશાળા')
      ) {
        openPanel('deepshala');
        setVoiceFeedback(lang === 'gu' ? 'AIF દીપશાળા ખોલી.' : 'Opened AIF DEEPSHALA.');
        return;
      }
      if (
        text.includes('teacher') ||
        text.includes('staff') ||
        text.includes('faculty') ||
        text.includes('શિક્ષક')
      ) {
        openPanel('faculty');
        setVoiceFeedback(lang === 'gu' ? 'શિક્ષકગણ ડિરેક્ટરી ખોલી.' : 'Opened Faculty Directory.');
        return;
      }
      if (
        text.includes('grid') ||
        text.includes('archive') ||
        text.includes('photo') ||
        text.includes('ફોટા')
      ) {
        setMenuOpen(false);
        setActivePanel(null);
        setGridView(true);
        setVoiceFeedback(lang === 'gu' ? 'ફોટો ગ્રીડ ખોલી.' : 'Opened Photo Grid.');
        return;
      }
      if (text.includes('sphere') || text.includes('home') || text.includes('મુખ્ય')) {
        goHomeSphere();
        setVoiceFeedback(lang === 'gu' ? '3D સ્ફિયર પર પાછા આવ્યા.' : 'Returned to 3D Sphere.');
        return;
      }

      openPanel('knowledge');
      setVoiceFeedback(
        lang === 'gu'
          ? `સાંભળ્યું: “${raw}” — જ્ઞાન વિભાગમાં શોધો.`
          : `Heard: “${raw}” — ready in Knowledge Corner.`
      );
    },
    [goHomeSphere, lang, openPanel]
  );

  const toggleVoiceNav = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceFeedback(
        lang === 'gu'
          ? 'આ બ્રાઉઝરમાં અવાજ ઓળખ સુવિધા ઉપલબ્ધ નથી.'
          : 'Voice recognition is not supported in this browser.'
      );
      return;
    }

    const rec = new Ctor();
    rec.lang = lang === 'gu' ? 'gu-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      handleVoiceCommand(transcript);
    };
    rec.onerror = () => {
      setListening(false);
      setVoiceFeedback(
        lang === 'gu'
          ? 'અવાજ સ્પષ્ટ સંભળાયો નથી.'
          : 'Could not hear clearly. Please try again.'
      );
    };
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    setVoiceFeedback(
      lang === 'gu'
        ? 'બોલો: “સિદ્ધિઓ”, “દીપશાળા”, “શિક્ષક”, “ફોટા” અથવા “English”'
        : 'Say: “Achievements”, “Deepshala”, “Faculty”, “Grid”, or “Gujarati”'
    );
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const chromeVisible = revealed;
  const hideBottomOverlays = gridView || lightboxOpen || !!activePanel || menuOpen;

  return (
    <div className="min-h-dvh bg-black text-[#F4F2EF] relative overflow-hidden">
      {/* SPLASH CURTAIN */}
      {!splashGone && (
        <div
          id="splash"
          className={`fixed inset-0 z-250 bg-black grid place-items-center content-center gap-6 transition-opacity duration-600 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
            splashOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="font-editorial text-[clamp(28px,4.4vw,52px)] tracking-tight text-[#F4F2EF] animate-rise-1">
            {lang === 'gu' ? SCHOOL_INFO.brandGu : SCHOOL_INFO.brandEn}
          </div>
          <div className="w-[clamp(130px,18vw,220px)] h-px bg-white/15 overflow-hidden animate-rise-2">
            <span
              className="block w-full h-full bg-[#F4F2EF] origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
              style={{ transform: `scaleX(${progress.toFixed(3)})` }}
            />
          </div>
          <div className="text-[10px] tracking-[0.26em] uppercase text-[#F4F2EF]/45 animate-rise-3 tabular-nums">
            UDISE {SCHOOL_INFO.udiseCode} · AY {SCHOOL_INFO.academicYear}
          </div>
        </div>
      )}

      {/* TOP BAR (STRICT 3-ZONE CONTRACT) */}
      <header
        className={`fixed top-0 left-0 right-0 z-90 flex items-center justify-between gap-8 transition-opacity duration-1000 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          chromeVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        style={{
          padding:
            'calc(var(--pad) * 0.85) var(--pad) calc(var(--pad) * 0.4)',
        }}
      >
        <a
          href="#sphere"
          onClick={(e) => {
            e.preventDefault();
            goHomeSphere();
          }}
          className="font-editorial text-[clamp(19px,2.1vw,26px)] leading-none text-white whitespace-nowrap shrink-0"
        >
          {lang === 'gu' ? SCHOOL_INFO.brandGu : SCHOOL_INFO.brandEn}
        </a>

        <nav
          className="hidden md:flex items-center gap-7 text-xs tracking-wide text-white/75"
          aria-label="Primary navigation"
        >
          <button
            type="button"
            onClick={() => {
              setActivePanel(null);
              setGridView((v) => !v);
            }}
            className="hover:text-white hover:underline underline-offset-8 decoration-white/40 transition-colors whitespace-nowrap shrink-0"
          >
            {gridView
              ? lang === 'gu'
                ? '3D સ્ફિયર'
                : '3D Sphere'
              : lang === 'gu'
              ? 'ફોટો ગ્રીડ'
              : 'Archive'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('achievements')}
            className="hover:text-white hover:underline underline-offset-8 decoration-white/40 transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'gu' ? 'સિદ્ધિઓ' : 'Achievements'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('deepshala')}
            className="hover:text-white hover:underline underline-offset-8 decoration-white/40 transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'gu' ? 'દીપશાળા' : 'Deepshala'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('faculty')}
            className="hover:text-white hover:underline underline-offset-8 decoration-white/40 transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'gu' ? 'શિક્ષકગણ' : 'Faculty'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('knowledge')}
            className="hover:text-white hover:underline underline-offset-8 decoration-white/40 transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'gu' ? 'જ્ઞાન વિભાગ' : 'Search'}
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="flex flex-col items-end justify-center gap-1.5 min-w-[44px] min-h-[44px] py-1 text-white shrink-0 group"
        >
          <span
            className={`text-xs md:text-sm leading-none transition-opacity duration-300 ${
              menuOpen ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {lang === 'gu' ? 'મેનુ' : 'Menu'}
          </span>
          <span className="relative block w-[42px] md:w-[52px] h-[14px]">
            <i
              className={`block absolute left-0 right-0 top-1/2 h-px bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
                menuOpen ? 'rotate-45 translate-y-0' : '-translate-y-[4px]'
              }`}
            />
            <i
              className={`block absolute left-0 top-1/2 h-px bg-white transition-all duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
                menuOpen
                  ? 'w-full -rotate-45 translate-y-0'
                  : 'w-[80%] translate-y-[4px] group-hover:-translate-x-1.5'
              }`}
            />
          </span>
        </button>
      </header>

      {/* 3D FIBONACCI SPHERE + GRID + FLIP LIGHTBOX */}
      <SphereStage
        lang={lang}
        revealed={revealed}
        gridView={gridView}
        modalOpen={!!activePanel || menuOpen}
        onImageDecoded={handleImageDecoded}
        onLightboxChange={setLightboxOpen}
      />

      {/* BOTTOM LEFT BIO CARD + INTERACTIVE UTILITIES */}
      <div
        className={`fixed z-55 transition-all duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          chromeVisible && !hideBottomOverlays
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
        style={{
          left: 'var(--pad)',
          bottom: 'var(--pad)',
          maxWidth: 'min(360px, calc(100vw - var(--pad) * 2))',
        }}
      >
        <div className="flex items-center gap-3.5 mb-3">
          <img
            src={SCHOOL_INFO.heroImageUrl}
            alt="Shri Barvala Baval Primary School"
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-[3px] object-cover border border-white/15 shrink-0"
          />
          <div>
            <b className="font-editorial font-normal text-lg md:text-xl text-[#F4F2EF] block leading-tight">
              {lang === 'gu'
                ? 'શ્રી બરવાળા બાવળ'
                : 'Shri Barvala Baval'}
            </b>
            <span className="text-[11px] text-[#8C8783] block mt-0.5">
              {lang === 'gu'
                ? 'કુકાવાવ, અમરેલી · બાલવાટિકા–૮'
                : 'Kukavav, Amreli · Balvatika–Std 8'}
            </span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#F4F2EF]/75 hidden sm:block">
          {lang === 'gu'
            ? 'GCERT સ્કૂલ ઓફ એક્સેલન્સ — તાલુકા ગણિત-વિજ્ઞાન મેળામાં પ્રથમ ક્રમ અને AIF દીપશાળા ડિજિટલ શિક્ષણ.'
            : 'GCERT School of Excellence pairing rural community warmth with Taluka 1st-Place science innovation and AIF DEEPSHALA digital classrooms.'}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGridView(true)}
            aria-label="Open photo grid"
            className="inline-flex items-center gap-2 px-3 py-1.5 text-[11px] font-medium text-[#F4F2EF] bg-white/10 hover:bg-white/20 border border-white/20 rounded-sm transition-colors whitespace-nowrap"
          >
            <span className="grid grid-cols-2 gap-[2px] w-2.5 h-2.5" aria-hidden="true">
              <span className="bg-current rounded-[1px]" />
              <span className="bg-current rounded-[1px]" />
              <span className="bg-current rounded-[1px]" />
              <span className="bg-current rounded-[1px]" />
            </span>
            {lang === 'gu' ? 'ગ્રીડ' : 'Grid'}
          </button>

          <button
            type="button"
            onClick={toggleVoiceNav}
            aria-pressed={listening}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium border rounded-sm transition-colors whitespace-nowrap ${
              listening
                ? 'bg-[#D6B37C] text-black border-[#D6B37C]'
                : 'bg-white/10 text-[#F4F2EF] border-white/20 hover:bg-white/20'
            }`}
          >
            {listening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
            {listening
              ? lang === 'gu'
                ? 'સાંભળે છે…'
                : 'Listening…'
              : lang === 'gu'
              ? 'અવાજ'
              : 'Voice'}
          </button>

          <div
            className="inline-flex items-center p-0.5 bg-white/10 border border-white/15 rounded-sm"
            role="group"
            aria-label="Language switch"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 text-[11px] rounded-sm transition-colors ${
                lang === 'en' ? 'bg-[#F4F2EF] text-black font-medium' : 'text-[#F4F2EF]/75'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('gu')}
              className={`px-2 py-1 text-[11px] rounded-sm transition-colors ${
                lang === 'gu' ? 'bg-[#F4F2EF] text-black font-medium' : 'text-[#F4F2EF]/75'
              }`}
            >
              ગુજ
            </button>
          </div>
        </div>

        {voiceFeedback && (
          <p className="mt-2 text-[11px] text-[#D6B37C]" aria-live="polite">
            {voiceFeedback}
          </p>
        )}
      </div>

      {/* GRID BACK-TO-SPHERE FLOATING TOGGLE */}
      <button
        type="button"
        onClick={() => setGridView(false)}
        aria-label="Return to 3D sphere"
        className={`fixed z-56 inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium text-black bg-[#F4F2EF] hover:bg-white rounded-sm shadow-lg transition-all duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          gridView && !activePanel && !lightboxOpen && !menuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
        style={{ left: 'var(--pad)', bottom: 'var(--pad)' }}
      >
        {lang === 'gu' ? '3D સ્ફિયર જુઓ' : 'Back to 3D Sphere'}
      </button>

      {/* DRAG TO ROTATE CUE */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-54 hidden lg:flex items-center gap-2.5 text-[10px] tracking-[0.24em] uppercase text-[#F4F2EF]/45 whitespace-nowrap pointer-events-none transition-opacity duration-500 ${
          chromeVisible && !hideBottomOverlays ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ bottom: 'calc(var(--pad) + 4px)' }}
      >
        <span className="cue-sweep block w-11 h-px bg-white/25 relative overflow-hidden" />
        {lang === 'gu' ? 'ખેંચીને ફેરવો' : 'Drag to rotate'}
      </div>

      {/* BOTTOM RIGHT COLOPHON */}
      <div
        className={`fixed z-55 hidden md:block text-xs text-[#F4F2EF]/70 tabular-nums transition-opacity duration-700 ${
          chromeVisible && !hideBottomOverlays ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        style={{ right: 'var(--pad)', bottom: 'var(--pad)' }}
      >
        UDISE {SCHOOL_INFO.udiseCode} · Made by Jenish
      </div>

      {/* FULL-SCREEN ANIMATED CLIP-PATH MENU OVERLAY */}
      <div
        id="menu"
        className={`fixed inset-0 z-80 bg-[#050505] grid place-items-center transition-[clip-path] duration-750 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          menuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{
          clipPath: menuOpen ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
        }}
      >
        <nav className="flex flex-col gap-1.5 text-center px-6">
          <button
            type="button"
            onClick={goHomeSphere}
            className="font-editorial text-[clamp(30px,6.5vw,66px)] leading-[1.1] text-[#F4F2EF]/60 hover:text-[#F4F2EF] hover:tracking-wide transition-all duration-300"
          >
            {lang === 'gu' ? '3D શાળા સ્ફિયર' : '3D Sphere'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              setActivePanel(null);
              setGridView(true);
            }}
            className="font-editorial text-[clamp(30px,6.5vw,66px)] leading-[1.1] text-[#F4F2EF]/60 hover:text-[#F4F2EF] hover:tracking-wide transition-all duration-300"
          >
            {lang === 'gu' ? 'ફોટો ગ્રીડ (૧૭)' : 'Photo Archive'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('achievements')}
            className="font-editorial text-[clamp(30px,6.5vw,66px)] leading-[1.1] text-[#F4F2EF]/60 hover:text-[#F4F2EF] hover:tracking-wide transition-all duration-300"
          >
            {lang === 'gu' ? 'સમાચાર અને સિદ્ધિઓ' : 'Press & Awards'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('deepshala')}
            className="font-editorial text-[clamp(30px,6.5vw,66px)] leading-[1.1] text-[#F4F2EF]/60 hover:text-[#F4F2EF] hover:tracking-wide transition-all duration-300"
          >
            {lang === 'gu' ? 'AIF દીપશાળા' : 'AIF Deepshala'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('faculty')}
            className="font-editorial text-[clamp(30px,6.5vw,66px)] leading-[1.1] text-[#F4F2EF]/60 hover:text-[#F4F2EF] hover:tracking-wide transition-all duration-300"
          >
            {lang === 'gu' ? 'શિક્ષકગણ (૭)' : 'Faculty Directory'}
          </button>
          <button
            type="button"
            onClick={() => openPanel('knowledge')}
            className="font-editorial text-[clamp(30px,6.5vw,66px)] leading-[1.1] text-[#F4F2EF]/60 hover:text-[#F4F2EF] hover:tracking-wide transition-all duration-300"
          >
            {lang === 'gu' ? 'જ્ઞાન અને નકશો' : 'Knowledge & Map'}
          </button>
        </nav>

        <div
          className="absolute text-xs text-[#8C8783] leading-relaxed flex flex-wrap justify-between gap-4"
          style={{
            left: 'var(--pad)',
            right: 'var(--pad)',
            bottom: 'var(--pad)',
          }}
        >
          <span>
            {lang === 'gu'
              ? `${SCHOOL_INFO.nameGu} · ${SCHOOL_INFO.blockGu}, ${SCHOOL_INFO.districtGu} · UDISE ${SCHOOL_INFO.udiseCode}`
              : `${SCHOOL_INFO.nameEn} · ${SCHOOL_INFO.blockEn}, ${SCHOOL_INFO.districtEn} · UDISE ${SCHOOL_INFO.udiseCode}`}
          </span>
          <span className="text-[#F4F2EF]/75">Made by Jenish</span>
        </div>
      </div>

      {/* SECTION DRAWER PANELS */}
      <SchoolPanels
        panel={activePanel}
        lang={lang}
        onClose={() => setActivePanel(null)}
        onChangePanel={openPanel}
        searchInputRef={searchInputRef}
      />

      {/* CUSTOM BLEND-MODE CURSOR */}
      <div id="cursor-dot" ref={dotRef} />
    </div>
  );
}
