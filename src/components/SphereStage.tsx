import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Language, SPHERE_SHOTS, SphereShot } from '../data/schoolData';

interface SphereStageProps {
  lang: Language;
  revealed: boolean;
  gridView: boolean;
  modalOpen: boolean;
  onImageDecoded: () => void;
  onLightboxChange?: (open: boolean) => void;
}

type GridCategory = 'all' | 'press' | 'deepshala' | 'classrooms' | 'campus';

interface CardGeo {
  u: { x: number; y: number; z: number };
  rot: string;
}

const PITCH_LIMIT = 32;
const RAD = Math.PI / 180;

function computeRadius(): number {
  const h = window.innerHeight;
  const w = window.innerWidth;
  const hr = w <= 380 ? 0.38 : w <= 640 ? 0.42 : 0.46;
  const wr = w <= 380 ? 0.48 : w <= 640 ? 0.52 : 0.58;
  const floor = w <= 380 ? 108 : w <= 640 ? 120 : 155;
  return Math.max(floor, Math.min(480, h * hr, w * wr));
}

function computePerspective(): number {
  const w = window.innerWidth;
  return w <= 380 ? 620 : w <= 640 ? 760 : w <= 900 ? 920 : 1150;
}

export function SphereStage({
  lang,
  revealed,
  gridView,
  modalOpen,
  onImageDecoded,
  onLightboxChange,
}: SphereStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gridCardRefs = useRef<(HTMLElement | null)[]>([]);

  const plateRef = useRef<HTMLDivElement | null>(null);
  const shotBoxRef = useRef<HTMLDivElement | null>(null);
  const lastFromElRef = useRef<HTMLElement | null>(null);
  const decodedSetRef = useRef<Set<number>>(new Set());

  const [focusedIdx, setFocusedIdx] = useState<number>(-1);
  const [gridFilter, setGridFilter] = useState<GridCategory>('all');
  const [loadedFlags, setLoadedFlags] = useState<boolean[]>(() =>
    SPHERE_SHOTS.map(() => false)
  );

  // Camera state kept in mutable ref for zero-jitter 60fps loop
  const camRef = useRef({
    R: 320,
    persp: 1150,
    spin: 0,
    tilt: -4,
    dragX: 0,
    dragY: 0,
    velX: 0,
    velY: 0,
    camZ: 0,
    camZTarget: 0,
    dragging: false,
    userInteracted: false,
    focused: -1,
    paused: false,
    lastW: 0,
    lastH: 0,
  });

  useEffect(() => {
    camRef.current.focused = focusedIdx;
    onLightboxChange?.(focusedIdx >= 0);
  }, [focusedIdx, onLightboxChange]);

  useEffect(() => {
    camRef.current.paused = gridView || modalOpen;
  }, [gridView, modalOpen]);

  // Fibonacci sphere unit coordinates
  const cardGeometry = useMemo<CardGeo[]>(() => {
    const N = SPHERE_SHOTS.length;
    const GA = Math.PI * (3 - Math.sqrt(5));
    return SPHERE_SHOTS.map((_, i) => {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * GA;
      const x = Math.cos(th) * rad;
      const z = Math.sin(th) * rad;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = (Math.atan2(x, z) * 180) / Math.PI;
      return {
        u: { x, y, z },
        rot: ` rotateY(${lon.toFixed(3)}deg) rotateX(${lat.toFixed(3)}deg)`,
      };
    });
  }, []);

  const layoutSphere = useCallback(
    (force = false) => {
      const cam = camRef.current;
      if (
        !force &&
        Math.abs(window.innerWidth - cam.lastW) < 20 &&
        Math.abs(window.innerHeight - cam.lastH) < 20
      ) {
        return;
      }
      cam.lastW = window.innerWidth;
      cam.lastH = window.innerHeight;

      const R = computeRadius();
      const persp = computePerspective();
      const scale =
        window.innerWidth <= 380 ? 0.44 : window.innerWidth <= 640 ? 0.46 : 0.48;
      const cw = Math.round(Math.max(78, R * scale));

      cam.R = R;
      cam.persp = persp;
      document.documentElement.style.setProperty('--persp', `${persp}px`);
      document.documentElement.style.setProperty('--cw', `${cw}px`);

      for (let i = 0; i < cardGeometry.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const { u, rot } = cardGeometry[i];
        el.style.transform = `translate3d(${(u.x * R).toFixed(2)}px,${(-u.y * R).toFixed(
          2
        )}px,${(u.z * R).toFixed(2)}px)${rot}`;
      }
    },
    [cardGeometry]
  );

  // Initial layout + resize observers
  useEffect(() => {
    layoutSphere(true);
    const onResize = () => layoutSphere(false);
    const onOrient = () => window.setTimeout(() => layoutSphere(true), 220);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onOrient);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrient);
    };
  }, [layoutSphere]);

  useEffect(() => {
    if (revealed) {
      layoutSphere(true);
    }
  }, [revealed, layoutSphere]);

  // 60fps camera animation loop
  useEffect(() => {
    let rafId = 0;
    const prevFade: string[] = SPHERE_SHOTS.map(() => '1');
    const prevDim: string[] = SPHERE_SHOTS.map(() => '0');

    const limitPitch = () => {
      const cam = camRef.current;
      const lo = -PITCH_LIMIT - cam.tilt;
      const hi = PITCH_LIMIT - cam.tilt;
      if (cam.dragY > hi) {
        cam.dragY = hi;
        cam.velY = 0;
      }
      if (cam.dragY < lo) {
        cam.dragY = lo;
        cam.velY = 0;
      }
    };

    const tick = () => {
      const cam = camRef.current;
      const lit = cam.focused >= 0;

      if (!lit && !cam.paused && !cam.dragging) {
        if (cam.velX !== 0 || cam.velY !== 0) {
          cam.dragX += cam.velX;
          cam.velX *= 0.94;
          cam.dragY += cam.velY;
          cam.velY *= 0.94;
          if (Math.abs(cam.velX) < 0.002) cam.velX = 0;
          if (Math.abs(cam.velY) < 0.002) cam.velY = 0;
          limitPitch();
        } else {
          // Gentle museum globe drift when idle
          cam.spin += cam.userInteracted ? 0.025 : 0.045;
        }
      }

      cam.camZ += (cam.camZTarget - cam.camZ) * 0.08;

      const sy = cam.spin + cam.dragX;
      const sx = cam.tilt + cam.dragY;

      if (worldRef.current) {
        worldRef.current.style.transform = `translateZ(${cam.camZ.toFixed(
          2
        )}px) rotateY(${sy.toFixed(3)}deg) rotateX(${sx.toFixed(3)}deg)`;
      }

      if (headlineRef.current) {
        headlineRef.current.style.transform = `rotateX(${(-sx).toFixed(
          3
        )}deg) rotateY(${(-sy).toFixed(3)}deg) translateZ(${(cam.R * 0.62).toFixed(
          1
        )}px)`;
        const maxZ = Math.max(1, Math.min(90, cam.R * 0.16));
        const p = Math.min(1, Math.max(0, cam.camZ / maxZ));
        headlineRef.current.style.opacity = String(Math.max(0.25, 1 - p * 0.5));
      }

      const ca = Math.cos(sy * RAD);
      const sa = Math.sin(sy * RAD);
      const cb = Math.cos(sx * RAD);
      const sb = Math.sin(sx * RAD);
      const near = cam.persp * 0.66;

      for (let i = 0; i < cardGeometry.length; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const { x: px, y: uy, z: pz } = cardGeometry[i].u;
        const py = -uy;
        const rz = py * sb + pz * cb;
        const zf = -sa * px + ca * rz;

        const base = 0.14 + 0.86 * Math.pow((zf + 1) / 2, 0.85);
        let dimN = 1 - base;
        const absZ = zf * cam.R + cam.camZ;
        let fadeN = absZ > near ? Math.max(0, 1 - (absZ - near) / 190) : 1;

        if (lit) {
          dimN = Math.min(1, dimN + 0.78);
          if (i === cam.focused) fadeN = 0;
        }

        const dimStr = dimN.toFixed(2);
        const fadeStr = fadeN.toFixed(2);

        if (fadeStr !== prevFade[i]) {
          el.style.opacity = fadeStr;
          prevFade[i] = fadeStr;
        }
        if (dimStr !== prevDim[i]) {
          el.style.setProperty('--d', dimStr);
          prevDim[i] = dimStr;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [cardGeometry]);

  // Pointer & wheel interactions for rotating and zooming the 3D sphere
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let px = 0;
    let py = 0;
    let moved = 0;
    let totX = 0;
    let totY = 0;
    let spin3d = false;
    let touching = false;
    let pressedCard: HTMLElement | null = null;

    const limitPitch = () => {
      const cam = camRef.current;
      const lo = -PITCH_LIMIT - cam.tilt;
      const hi = PITCH_LIMIT - cam.tilt;
      if (cam.dragY > hi) {
        cam.dragY = hi;
        cam.velY = 0;
      }
      if (cam.dragY < lo) {
        cam.dragY = lo;
        cam.velY = 0;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const cam = camRef.current;
      if (cam.focused >= 0 || cam.paused) return;
      cam.dragging = true;
      cam.velX = 0;
      cam.velY = 0;
      moved = 0;
      totX = 0;
      totY = 0;
      px = e.clientX;
      py = e.clientY;
      pressedCard =
        e.target instanceof Element
          ? (e.target.closest('.sphere-card') as HTMLElement | null)
          : null;
      touching = e.pointerType === 'touch';
      spin3d = !touching;
      if (!touching && stage.setPointerCapture) {
        try {
          stage.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const cam = camRef.current;
      if (!cam.dragging) return;
      const rawX = e.clientX - px;
      const rawY = e.clientY - py;
      totX += Math.abs(rawX);
      totY += Math.abs(rawY);
      moved += Math.abs(rawX) + Math.abs(rawY);

      if (!spin3d && touching && totX + totY > 8) {
        spin3d = true;
        if (stage.setPointerCapture) {
          try {
            stage.setPointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        }
      }

      if (spin3d) {
        cam.userInteracted = true;
        const hx = rawX * 0.14;
        const hy = rawY * 0.14;
        cam.dragX += hx;
        cam.velX = hx;
        cam.dragY -= hy;
        cam.velY = -hy;
        limitPitch();
      }
      px = e.clientX;
      py = e.clientY;
    };

    const onRelease = () => {
      camRef.current.dragging = false;
      spin3d = false;
    };

    const clickSlop = window.matchMedia('(pointer:coarse)').matches ? 14 : 6;
    const onStageClickCapture = (e: MouseEvent) => {
      if (moved > clickSlop) {
        e.stopPropagation();
        moved = 0;
        pressedCard = null;
      }
    };

    const onStageClick = (e: MouseEvent) => {
      const cam = camRef.current;
      if (cam.focused >= 0 || cam.paused) return;
      const targetEl =
        e.target instanceof Element
          ? (e.target.closest('.sphere-card') as HTMLElement | null)
          : null;
      const chosen = targetEl || pressedCard;
      pressedCard = null;
      if (chosen && chosen.dataset.idx) {
        const idx = Number(chosen.dataset.idx);
        if (!Number.isNaN(idx)) {
          openShot(idx, chosen);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      const cam = camRef.current;
      if (cam.focused >= 0 || cam.paused) return;
      const maxZoom = Math.min(90, cam.R * 0.16);
      cam.camZTarget = Math.max(
        -40,
        Math.min(maxZoom, cam.camZTarget - e.deltaY * 0.18)
      );
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    stage.addEventListener('click', onStageClickCapture, true);
    stage.addEventListener('click', onStageClick);
    stage.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      stage.removeEventListener('click', onStageClickCapture, true);
      stage.removeEventListener('click', onStageClick);
      stage.removeEventListener('wheel', onWheel);
    };
  });

  // FLIP transform helper
  const computeFlipTransform = (fromRect?: DOMRect): string | null => {
    const box = shotBoxRef.current;
    if (!fromRect || !box) return null;
    const to = box.getBoundingClientRect();
    if (!to.width) return null;
    const dx = fromRect.left + fromRect.width / 2 - (to.left + to.width / 2);
    const dy = fromRect.top + fromRect.height / 2 - (to.top + to.height / 2);
    const sc = Math.max(0.05, fromRect.width / to.width);
    return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
  };

  const openShot = (idx: number, fromEl: HTMLElement | null) => {
    const sourceEl = fromEl || cardRefs.current[idx] || null;
    lastFromElRef.current = sourceEl;
    camRef.current.velX = 0;
    camRef.current.velY = 0;
    camRef.current.dragging = false;
    setFocusedIdx(idx);

    requestAnimationFrame(() => {
      const plate = plateRef.current;
      if (!plate) return;
      plate.style.transition = 'none';
      plate.style.transform = '';
      plate.style.opacity = '';
      void plate.offsetHeight;

      const startTransform = computeFlipTransform(sourceEl?.getBoundingClientRect());
      if (startTransform) {
        plate.style.transform = startTransform;
        plate.style.opacity = '0';
        void plate.offsetHeight;
      }

      plate.style.transition = '';
      plate.style.transform = '';
      plate.style.opacity = '';
    });
  };

  const closeShot = useCallback(() => {
    if (focusedIdx < 0) return;
    const cardEl = lastFromElRef.current || cardRefs.current[focusedIdx];
    const backTransform = computeFlipTransform(cardEl?.getBoundingClientRect());
    const plate = plateRef.current;

    setFocusedIdx(-1);

    if (plate && backTransform) {
      plate.style.transform = backTransform;
      plate.style.opacity = '0';
      window.setTimeout(() => {
        if (!plateRef.current) return;
        plateRef.current.style.transition = 'none';
        plateRef.current.style.transform = '';
        plateRef.current.style.opacity = '';
        void plateRef.current.offsetHeight;
        plateRef.current.style.transition = '';
      }, 620);
    }
  }, [focusedIdx]);

  // Keyboard navigation in lightbox
  useEffect(() => {
    if (focusedIdx < 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeShot();
      } else if (e.key === 'ArrowRight') {
        const next = (focusedIdx + 1) % SPHERE_SHOTS.length;
        lastFromElRef.current = cardRefs.current[next];
        setFocusedIdx(next);
      } else if (e.key === 'ArrowLeft') {
        const prev = (focusedIdx - 1 + SPHERE_SHOTS.length) % SPHERE_SHOTS.length;
        lastFromElRef.current = cardRefs.current[prev];
        setFocusedIdx(prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusedIdx, closeShot]);

  const handleThumbLoad = (idx: number) => {
    setLoadedFlags((prev) => {
      if (prev[idx]) return prev;
      const next = [...prev];
      next[idx] = true;
      return next;
    });
    if (!decodedSetRef.current.has(idx)) {
      decodedSetRef.current.add(idx);
      onImageDecoded();
    }
  };

  const headlineWords =
    lang === 'gu'
      ? ['પ્રતિભા,', 'પ્રયોગ', 'અને', 'પ્રગતિ']
      : ['Talent,', 'Experiment', '&', 'Progress'];

  const activeShot: SphereShot | null =
    focusedIdx >= 0 ? SPHERE_SHOTS[focusedIdx] : null;

  const filteredGridShots = SPHERE_SHOTS.map((shot, idx) => ({ shot, idx })).filter(
    ({ shot }) => gridFilter === 'all' || shot.category === gridFilter
  );

  const gridCategories: Array<{ id: GridCategory; en: string; gu: string }> = [
    { id: 'all', en: `All (${SPHERE_SHOTS.length})`, gu: `બધા (${SPHERE_SHOTS.length})` },
    { id: 'press', en: 'Press & Awards', gu: 'સમાચાર અને એવોર્ડ્સ' },
    { id: 'deepshala', en: 'AIF Deepshala & Labs', gu: 'દીપશાળા અને લેબ' },
    { id: 'classrooms', en: 'Classrooms', gu: 'વર્ગખંડો' },
    { id: 'campus', en: 'Campus & Heritage', gu: 'પરિસર અને મંદિર' },
  ];

  return (
    <>
      {/* 3D FIBONACCI SPHERE STAGE */}
      <div
        id="stage"
        ref={stageRef}
        className={`fixed inset-0 z-10 overflow-hidden transition-[opacity,filter] duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          gridView || modalOpen
            ? 'opacity-0 blur-md pointer-events-none'
            : 'opacity-100 pointer-events-auto'
        }`}
        style={{
          perspective: 'var(--persp)',
          perspectiveOrigin: '50% 50%',
          touchAction: 'none',
        }}
      >
        <div
          ref={worldRef}
          className="absolute top-1/2 left-1/2 w-0 h-0"
          style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        >
          <div
            className="absolute top-0 left-0 w-0 h-0"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {SPHERE_SHOTS.map((shot, i) => (
              <div
                key={shot.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                data-idx={i}
                className={`sphere-card group absolute top-0 left-0 cursor-pointer ${
                  shot.tall ? 'tall' : ''
                }`}
                style={{
                  width: 'var(--cw)',
                  height: shot.tall
                    ? 'calc(var(--cw) * 1.25)'
                    : 'calc(var(--cw) / 1.5)',
                  marginLeft: 'calc(var(--cw) / -2)',
                  marginTop: shot.tall
                    ? 'calc(var(--cw) * -0.625)'
                    : 'calc(var(--cw) / -3)',
                }}
              >
                <figure className="w-full h-full overflow-hidden rounded-[3px] bg-[#0B0B0B] relative transition-transform duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-[1.05]">
                  <img
                    src={shot.src}
                    alt={lang === 'gu' ? shot.titleGu : shot.title}
                    referrerPolicy="no-referrer"
                    onLoad={() => handleThumbLoad(i)}
                    onError={() => handleThumbLoad(i)}
                    className={`w-full h-full ${
                      shot.contain ? 'object-cover object-top' : 'object-cover'
                    } transition-opacity duration-700 ${
                      loadedFlags[i] ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </figure>
              </div>
            ))}
          </div>

          <h1
            id="headline"
            ref={headlineRef}
            className="font-editorial absolute top-0 left-0 text-center font-normal text-[clamp(24px,3.8vw,56px)] leading-[1.08] tracking-[-0.01em] text-white pointer-events-none select-none"
            style={{
              width: 'var(--hw)',
              marginLeft: 'calc(var(--hw) / -2)',
              textShadow: '0 2px 34px rgba(0, 0, 0, 0.72)',
            }}
          >
            <span className="inner block absolute top-0 left-0 w-full -translate-y-1/2">
              {headlineWords.map((word, wi) => (
                <span
                  key={`${lang}-${word}-${wi}`}
                  style={{ '--word-i': wi } as React.CSSProperties}
                >
                  {word}
                </span>
              ))}
            </span>
          </h1>
        </div>
      </div>

      {/* DEPTH VIGNETTE */}
      <div
        className={`fixed inset-0 z-12 pointer-events-none transition-opacity duration-500 ${
          gridView || focusedIdx >= 0 || modalOpen ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 88% 92% at 50% 50%, rgba(0,0,0,0) 46%, rgba(0,0,0,0.28) 78%, rgba(0,0,0,0.78) 100%)',
        }}
      />

      {/* FLAT PHOTO GRID ARCHIVE */}
      <div
        id="grid"
        className={`fixed inset-0 z-20 bg-black overflow-y-auto overflow-x-hidden transition-opacity duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          gridView && !modalOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        style={{
          padding:
            'calc(var(--pad) * 3.2) var(--pad) calc(var(--pad) * 4.5)',
        }}
      >
        <div className="max-w-[1520px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-white/15">
            <div>
              <p className="text-xs text-[#8C8783] mb-2">
                {lang === 'gu'
                  ? 'વાસ્તવિક શાળા સંગ્રહ · ૧૭ તસવીરો'
                  : 'Complete Visual Archive · 17 Verified Frames'}
              </p>
              <h2 className="font-editorial text-2xl md:text-4xl text-[#F4F2EF]">
                {lang === 'gu'
                  ? 'શ્રી બરવાળા બાવળ પ્રાથમિક શાળા — ફોટો સંગ્રહ'
                  : 'Shri Barvala Baval — Campus & Honours Grid'}
              </h2>
            </div>

            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-white/8 rounded-sm"
              role="tablist"
              aria-label="Filter photo archive"
            >
              {gridCategories.map((cat) => {
                const active = gridFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGridFilter(cat.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#F4F2EF] text-black'
                        : 'text-[#F4F2EF]/70 hover:text-white'
                    }`}
                  >
                    {lang === 'gu' ? cat.gu : cat.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
            {filteredGridShots.map(({ shot, idx }) => (
              <figure
                key={shot.id}
                ref={(el) => {
                  gridCardRefs.current[idx] = el;
                }}
                data-idx={idx}
                onClick={() => openShot(idx, gridCardRefs.current[idx])}
                className="group relative aspect-[3/2] overflow-hidden rounded-[3px] bg-[#0B0B0B] border border-white/10 cursor-pointer"
              >
                <img
                  src={shot.src}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  alt={lang === 'gu' ? shot.titleGu : shot.title}
                  className={`w-full h-full ${
                    shot.contain ? 'object-cover object-top' : 'object-cover'
                  } opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)]`}
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-3 pt-8 bg-gradient-to-t from-black/85 via-black/40 to-transparent opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                  <span className="font-editorial block text-sm md:text-[15px] text-[#F4F2EF] leading-snug">
                    {lang === 'gu' ? shot.titleGu : shot.title}
                  </span>
                  <span className="block text-[11px] text-[#F4F2EF]/65 mt-0.5 truncate">
                    {lang === 'gu' ? shot.whereGu : shot.where}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      {/* FLIP ZOOM LIGHTBOX */}
      <div
        id="lit"
        role="dialog"
        aria-modal={focusedIdx >= 0}
        aria-hidden={focusedIdx < 0}
        className={`fixed inset-0 z-90 grid place-items-center p-4 md:p-10 transition-opacity duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          focusedIdx >= 0
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute inset-0" onClick={closeShot} />

        <div
          ref={plateRef}
          className="relative w-full max-w-[860px] origin-center transition-[transform,opacity] duration-[620ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
          style={{
            width: 'min(88vw, 860px, calc((100dvh - 220px) * 1.5))',
          }}
        >
          <div
            ref={shotBoxRef}
            className="relative w-full aspect-[3/2] rounded-[2px] bg-[#0B0B0B] shadow-[0_30px_90px_rgba(0,0,0,0.85)] overflow-hidden border border-white/10"
          >
            {activeShot && (
              <img
                src={activeShot.src}
                alt={lang === 'gu' ? activeShot.titleGu : activeShot.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full ${
                  activeShot.contain ? 'object-contain bg-black' : 'object-cover'
                }`}
              />
            )}

            <button
              type="button"
              onClick={closeShot}
              className="absolute top-3 right-3.5 z-10 min-w-[44px] min-h-[40px] px-3.5 py-2 text-xs font-medium text-[#F4F2EF] bg-black/50 hover:bg-black/75 border border-white/70 hover:border-white rounded-md transition-colors"
            >
              {lang === 'gu' ? 'બંધ કરો' : 'Close'}
            </button>

            {focusedIdx >= 0 && (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() => {
                    const prev =
                      (focusedIdx - 1 + SPHERE_SHOTS.length) %
                      SPHERE_SHOTS.length;
                    lastFromElRef.current = cardRefs.current[prev];
                    setFocusedIdx(prev);
                  }}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 inline-flex items-center justify-center bg-black/45 hover:bg-black/75 text-white border border-white/25 rounded-sm transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() => {
                    const next = (focusedIdx + 1) % SPHERE_SHOTS.length;
                    lastFromElRef.current = cardRefs.current[next];
                    setFocusedIdx(next);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 inline-flex items-center justify-center bg-black/45 hover:bg-black/75 text-white border border-white/25 rounded-sm transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {activeShot && (
            <div className="grid grid-cols-1 md:grid-cols-[0.82fr_1.18fr] gap-3 md:gap-10 pt-4 items-start">
              <div>
                <h2 className="font-editorial text-[clamp(20px,2.2vw,30px)] font-normal leading-[1.12] text-[#F4F2EF]">
                  {lang === 'gu' ? activeShot.titleGu : activeShot.title}
                </h2>
                <div className="mt-1.5 text-xs text-[#F4F2EF]/60">
                  {lang === 'gu' ? activeShot.whereGu : activeShot.where}
                </div>
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#F4F2EF]/90">
                {lang === 'gu' ? activeShot.noteGu : activeShot.note}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
