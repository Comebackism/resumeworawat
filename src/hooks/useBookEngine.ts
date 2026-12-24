"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  BOOK_SPREADS,
  MAX_SPREAD,
  MIN_SPREAD,
  TOTAL_LEAVES,
  TOTAL_SPREADS,
  clampSpread,
  computeLeafZIndex,
  computeMobilePageZIndex,
  spreadFromHash,
} from "@/lib/bookConfig";

const COVER_SPRING = { stiffness: 85, damping: 16.5 };
const PAPER_SPRING = { stiffness: 118, damping: 18.5 };
const CASCADE_STAGGER_MS = 105;
const MOBILE_OPEN_ANGLE = -108;

const INTERACTIVE_SELECTOR =
  'a, button:not([data-dogear]), input, textarea, select, label, code, [role="tab"], [data-no-drag]';

interface VelocitySample {
  x: number;
  t: number;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  samples: VelocitySample[];
  mode: "pending" | "turn" | "scroll";
  direction: "next" | "prev";
  targetIndex: number; // desktop: leaf index 0..5; mobile: page index 0..5
  rectWidth: number;
  fromDogEar: boolean;
  fromCover: boolean;
}

function useMediaQuery(query: string, serverFallback = false): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    () => (typeof window === "undefined" ? serverFallback : window.matchMedia(query).matches),
    () => serverFallback,
  );
}

function getSpringForLeaf(index: number) {
  return index === 0 ? COVER_SPRING : PAPER_SPRING;
}

function computePointerVelocity(samples: VelocitySample[]): number {
  if (samples.length < 2) return 0;
  const newest = samples[samples.length - 1];
  let oldest = samples[0];
  for (let i = samples.length - 1; i >= 0; i -= 1) {
    oldest = samples[i];
    if (newest.t - oldest.t >= 40) break;
  }
  const dt = newest.t - oldest.t;
  if (dt <= 0) return 0;
  return (newest.x - oldest.x) / dt; // px/ms
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(INTERACTIVE_SELECTOR));
}

function getDogEarDirection(target: EventTarget | null): "next" | "prev" | null {
  if (!(target instanceof Element)) return null;
  const btn = target.closest<HTMLElement>("[data-dogear]");
  if (!btn) return null;
  const dir = btn.dataset.dogear;
  return dir === "next" || dir === "prev" ? dir : null;
}

export interface BookEngineReturn {
  spread: number;
  isMobile: boolean;
  prefersReducedMotion: boolean;
  isFlipping: boolean;
  hasOpened: boolean;
  hintNudge: boolean;
  soundEnabled: boolean;
  toggleSound: () => boolean;
  goToSpread: (target: number, options?: { instant?: boolean; silent?: boolean }) => void;
  turnNext: () => void;
  turnPrev: () => void;
  leafRefCallbacks: ReadonlyArray<(el: HTMLDivElement | null) => void>;
  mobilePageRefCallbacks: ReadonlyArray<(el: HTMLDivElement | null) => void>;
  assemblyRef: React.RefObject<HTMLDivElement | null>;
  mobileStageRef: React.RefObject<HTMLDivElement | null>;
  onDesktopPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onDesktopPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onDesktopPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onDesktopPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onMobilePointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onMobilePointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onMobilePointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onMobilePointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onStageClickCapture: (event: ReactMouseEvent<HTMLDivElement>) => void;
}

export function useBookEngine(isDrawerOpen = false): BookEngineReturn {
  const isMobile = useMediaQuery("(max-width: 959px)", false);
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", false);

  const [spread, setSpread] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [hintNudge, setHintNudge] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const spreadRef = useRef(0);
  const isMobileRef = useRef(isMobile);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const soundEnabledRef = useRef(soundEnabled);
  const drawerOpenRef = useRef(isDrawerOpen);

  useEffect(() => {
    isMobileRef.current = isMobile;
  }, [isMobile]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    drawerOpenRef.current = isDrawerOpen;
  }, [isDrawerOpen]);

  // DOM refs updated at 60fps without React re-renders
  const assemblyRef = useRef<HTMLDivElement | null>(null);
  const mobileStageRef = useRef<HTMLDivElement | null>(null);
  const leafRefs = useRef<Array<HTMLDivElement | null>>(Array(TOTAL_LEAVES).fill(null));
  const mobilePageRefs = useRef<Array<HTMLDivElement | null>>(Array(TOTAL_SPREADS).fill(null));

  // Desktop physics arrays (6 leaves)
  const anglesRef = useRef<number[]>(Array(TOTAL_LEAVES).fill(0));
  const velocitiesRef = useRef<number[]>(Array(TOTAL_LEAVES).fill(0));
  const targetsRef = useRef<number[]>(Array(TOTAL_LEAVES).fill(0));
  const startTimesRef = useRef<number[]>(Array(TOTAL_LEAVES).fill(0));

  // Mobile physics arrays (6 single pages)
  const mobileAnglesRef = useRef<number[]>(Array(TOTAL_SPREADS).fill(0));
  const mobileVelocitiesRef = useRef<number[]>(Array(TOTAL_SPREADS).fill(0));
  const mobileTargetsRef = useRef<number[]>(Array(TOTAL_SPREADS).fill(0));
  const mobileStartTimesRef = useRef<number[]>(Array(TOTAL_SPREADS).fill(0));

  const rafIdRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const suppressClickTimerRef = useRef<number | null>(null);
  const autoOpenTimerRef = useRef<number | null>(null);
  const nudgeTimerRef = useRef<number | null>(null);
  const nudgeClearTimerRef = useRef<number | null>(null);
  const userInteractedRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const cancelAutoOpen = useCallback(() => {
    userInteractedRef.current = true;
    if (autoOpenTimerRef.current !== null) {
      window.clearTimeout(autoOpenTimerRef.current);
      autoOpenTimerRef.current = null;
    }
  }, []);

  const playPaperSound = useCallback((isCover = false) => {
    if (!soundEnabledRef.current || typeof window === "undefined") return;
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      const duration = isCover ? 0.2 : 0.145;
      const sampleRate = ctx.sampleRate;
      const frameCount = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);

      // Soft pink-ish filtered noise for tactile paper slide
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < frameCount; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.08) * 0.4;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      const now = ctx.currentTime;
      filter.frequency.setValueAtTime(isCover ? 520 : 1450, now);
      filter.frequency.exponentialRampToValueAtTime(isCover ? 220 : 580, now + duration);
      filter.Q.value = isCover ? 1.1 : 1.6;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isCover ? 0.075 : 0.055, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
      source.stop(now + duration + 0.01);
    } catch {
      // Ignore audio errors gracefully
    }
  }, []);

  const toggleSound = useCallback((): boolean => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
    if (next) {
      playPaperSound(false);
    }
    return next;
  }, [playPaperSound]);

  const resetScrollForSpread = useCallback((targetSpread: number) => {
    const mobileScroll =
      mobilePageRefs.current[targetSpread]?.querySelector<HTMLElement>(".mobile-page-scroll");
    if (mobileScroll && mobileScroll.scrollTop > 0) {
      mobileScroll.scrollTop = 0;
    }

    if (targetSpread > 0) {
      const leftScroll = leafRefs.current[targetSpread - 1]?.querySelector<HTMLElement>(
        ".leaf-face--back .page-scroll-body",
      );
      if (leftScroll && leftScroll.scrollTop > 0) {
        leftScroll.scrollTop = 0;
      }
    }

    if (targetSpread < TOTAL_LEAVES) {
      const rightScroll = leafRefs.current[targetSpread]?.querySelector<HTMLElement>(
        ".leaf-face--front .page-scroll-body",
      );
      if (rightScroll && rightScroll.scrollTop > 0) {
        rightScroll.scrollTop = 0;
      }
    }
  }, []);

  const applyDesktopDOM = useCallback((now: number) => {
    const angles = anglesRef.current;
    const velocities = velocitiesRef.current;
    const targets = targetsRef.current;
    const starts = startTimesRef.current;
    const drag = dragRef.current;

    let maxLeftShadow = 0;
    let maxRightShadow = 0;
    let maxVel = 0;

    for (let i = 0; i < TOTAL_LEAVES; i += 1) {
      const el = leafRefs.current[i];
      if (!el) continue;

      const angle = angles[i];
      const isDragged = Boolean(drag && drag.mode === "turn" && drag.targetIndex === i);
      const isPending = now < starts[i] && Math.abs(angle - targets[i]) > 0.08;
      const isMoving =
        isDragged ||
        isPending ||
        Math.abs(angle - targets[i]) > 0.08 ||
        Math.abs(velocities[i]) > 0.25;

      const zIndex = computeLeafZIndex(i, angle, isMoving, isDragged, TOTAL_LEAVES);
      const p = Math.min(1, Math.max(0, -angle / 180));
      const bend = Math.sin(p * Math.PI);

      el.style.zIndex = String(zIndex);
      el.style.transform = `translateZ(${(zIndex * 0.15).toFixed(2)}px) rotateY(${angle.toFixed(3)}deg)`;
      el.style.setProperty("--flip-p", p.toFixed(4));
      el.style.setProperty("--flip-bend", bend.toFixed(4));
      el.classList.toggle("is-turning", isMoving);

      if (isMoving) {
        if (p > 0.01 && p < 0.5) {
          const strength = Math.sin(p * Math.PI * 2) * 0.65 + (0.5 - p) * 0.35;
          maxRightShadow = Math.max(maxRightShadow, Math.min(1, strength));
        } else if (p >= 0.5 && p < 0.99) {
          const strength = Math.sin((1 - p) * Math.PI * 2) * 0.65 + (p - 0.5) * 0.35;
          maxLeftShadow = Math.max(maxLeftShadow, Math.min(1, strength));
        }
        if (Math.abs(velocities[i]) > Math.abs(maxVel)) {
          maxVel = velocities[i];
        }
      }
    }

    const assembly = assemblyRef.current;
    if (assembly) {
      assembly.style.setProperty("--cast-left", maxLeftShadow.toFixed(3));
      assembly.style.setProperty("--cast-right", maxRightShadow.toFixed(3));
      const sway = Math.max(-9, Math.min(9, maxVel * 0.016));
      assembly.style.setProperty("--ribbon-sway", `${sway.toFixed(2)}deg`);
    }
  }, []);

  const applyMobileDOM = useCallback((now: number) => {
    const angles = mobileAnglesRef.current;
    const velocities = mobileVelocitiesRef.current;
    const targets = mobileTargetsRef.current;
    const starts = mobileStartTimesRef.current;
    const drag = dragRef.current;

    let castShadow = 0;

    for (let i = 0; i < TOTAL_SPREADS; i += 1) {
      const el = mobilePageRefs.current[i];
      if (!el) continue;

      const angle = angles[i];
      const isDragged = Boolean(drag && drag.mode === "turn" && drag.targetIndex === i);
      const isPending = now < starts[i] && Math.abs(angle - targets[i]) > 0.08;
      const isMoving =
        isDragged ||
        isPending ||
        Math.abs(angle - targets[i]) > 0.08 ||
        Math.abs(velocities[i]) > 0.25;

      const zIndex = computeMobilePageZIndex(i, angle, isMoving, isDragged, TOTAL_SPREADS);
      const p = Math.min(1, Math.max(0, angle / MOBILE_OPEN_ANGLE));
      const bend = Math.sin(p * Math.PI);

      // Fade page smoothly out once it rotates past -70deg so it exits left cleanly
      let opacity = 1;
      if (angle < -70) {
        opacity = Math.max(0, 1 - (-angle - 70) / 34);
      }

      const isFullyTurned = !isMoving && angle <= MOBILE_OPEN_ANGLE + 0.5;

      el.style.zIndex = String(zIndex);
      el.style.transform = `translateZ(${(zIndex * 0.15).toFixed(2)}px) rotateY(${angle.toFixed(3)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.visibility = isFullyTurned ? "hidden" : "visible";
      el.style.setProperty("--flip-p", p.toFixed(4));
      el.style.setProperty("--flip-bend", bend.toFixed(4));
      el.classList.toggle("is-turning", isMoving);

      if (isMoving && p > 0.01 && p < 0.95) {
        castShadow = Math.max(castShadow, Math.sin(p * Math.PI));
      }
    }

    const stage = mobileStageRef.current;
    if (stage) {
      stage.style.setProperty("--mobile-cast", castShadow.toFixed(3));
    }
  }, []);

  const ensureLoop = useCallback(() => {
    if (typeof window === "undefined") return;
    if (rafIdRef.current !== null) return;

    lastFrameRef.current = performance.now();
    setIsFlipping(true);

    const tick = (now: number) => {
      const rawDt = lastFrameRef.current ? (now - lastFrameRef.current) / 1000 : 1 / 60;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.032);
      lastFrameRef.current = now;

      const subSteps = 2;
      const subDt = dt / subSteps;
      const drag = dragRef.current;
      let anyActive = Boolean(drag && drag.mode === "turn");

      if (!isMobileRef.current) {
        const angles = anglesRef.current;
        const velocities = velocitiesRef.current;
        const targets = targetsRef.current;
        const starts = startTimesRef.current;

        for (let i = 0; i < TOTAL_LEAVES; i += 1) {
          if (drag && drag.mode === "turn" && drag.targetIndex === i) continue;

          if (now < starts[i]) {
            if (Math.abs(angles[i] - targets[i]) > 0.08) anyActive = true;
            continue;
          }

          if (Math.abs(angles[i] - targets[i]) <= 0.08 && Math.abs(velocities[i]) <= 0.25) {
            angles[i] = targets[i];
            velocities[i] = 0;
            continue;
          }

          const { stiffness, damping } = getSpringForLeaf(i);
          for (let s = 0; s < subSteps; s += 1) {
            const disp = angles[i] - targets[i];
            const accel = -stiffness * disp - damping * velocities[i];
            velocities[i] += accel * subDt;
            angles[i] += velocities[i] * subDt;

            if (angles[i] > 0) {
              angles[i] = 0;
              if (velocities[i] > 0) velocities[i] = 0;
            } else if (angles[i] < -180) {
              angles[i] = -180;
              if (velocities[i] < 0) velocities[i] = 0;
            }
          }

          if (Math.abs(angles[i] - targets[i]) <= 0.08 && Math.abs(velocities[i]) <= 0.25) {
            angles[i] = targets[i];
            velocities[i] = 0;
          } else {
            anyActive = true;
          }
        }

        applyDesktopDOM(now);
      } else {
        const angles = mobileAnglesRef.current;
        const velocities = mobileVelocitiesRef.current;
        const targets = mobileTargetsRef.current;
        const starts = mobileStartTimesRef.current;

        for (let i = 0; i < TOTAL_SPREADS; i += 1) {
          if (drag && drag.mode === "turn" && drag.targetIndex === i) continue;

          if (now < starts[i]) {
            if (Math.abs(angles[i] - targets[i]) > 0.08) anyActive = true;
            continue;
          }

          if (Math.abs(angles[i] - targets[i]) <= 0.08 && Math.abs(velocities[i]) <= 0.25) {
            angles[i] = targets[i];
            velocities[i] = 0;
            continue;
          }

          const { stiffness, damping } = i === 0 ? COVER_SPRING : PAPER_SPRING;

          for (let s = 0; s < subSteps; s += 1) {
            const disp = angles[i] - targets[i];
            const accel = -stiffness * disp - damping * velocities[i];
            velocities[i] += accel * subDt;
            angles[i] += velocities[i] * subDt;

            if (angles[i] > 0) {
              angles[i] = 0;
              if (velocities[i] > 0) velocities[i] = 0;
            } else if (angles[i] < MOBILE_OPEN_ANGLE) {
              angles[i] = MOBILE_OPEN_ANGLE;
              if (velocities[i] < 0) velocities[i] = 0;
            }
          }

          if (Math.abs(angles[i] - targets[i]) <= 0.08 && Math.abs(velocities[i]) <= 0.25) {
            angles[i] = targets[i];
            velocities[i] = 0;
          } else {
            anyActive = true;
          }
        }

        applyMobileDOM(now);
      }

      if (anyActive) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
        lastFrameRef.current = 0;
        setIsFlipping(false);
      }
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [applyDesktopDOM, applyMobileDOM]);

  const syncAllDOMImmediate = useCallback(
    (targetSpread: number) => {
      for (let i = 0; i < TOTAL_LEAVES; i += 1) {
        const targetAngle = i < targetSpread ? -180 : 0;
        anglesRef.current[i] = targetAngle;
        targetsRef.current[i] = targetAngle;
        velocitiesRef.current[i] = 0;
        startTimesRef.current[i] = 0;
      }
      for (let i = 0; i < TOTAL_SPREADS; i += 1) {
        const targetAngle = i < targetSpread ? MOBILE_OPEN_ANGLE : 0;
        mobileAnglesRef.current[i] = targetAngle;
        mobileTargetsRef.current[i] = targetAngle;
        mobileVelocitiesRef.current[i] = 0;
        mobileStartTimesRef.current[i] = 0;
      }
      const now = typeof performance !== "undefined" ? performance.now() : 0;
      applyDesktopDOM(now);
      applyMobileDOM(now);
    },
    [applyDesktopDOM, applyMobileDOM],
  );

  const updateUrlHash = useCallback((nextSpread: number) => {
    if (typeof window === "undefined") return;
    const meta = BOOK_SPREADS[nextSpread];
    if (!meta) return;
    const nextHash = nextSpread === 0 ? window.location.pathname + window.location.search : meta.hash;
    if (window.location.hash !== meta.hash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, []);

  const goToSpread = useCallback(
    (rawTarget: number, options?: { instant?: boolean; silent?: boolean }) => {
      const next = clampSpread(rawTarget);
      const prev = spreadRef.current;
      const instant = Boolean(options?.instant || reducedMotionRef.current);

      if (!options?.silent) {
        cancelAutoOpen();
      }

      spreadRef.current = next;
      setSpread(next);
      if (next > 0) {
        setHasOpened(true);
      }

      if (next !== prev) {
        resetScrollForSpread(next);
      }

      if (!options?.silent) {
        updateUrlHash(next);
      }

      if (instant) {
        if (rafIdRef.current !== null) {
          window.cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        syncAllDOMImmediate(next);
        setIsFlipping(false);
        return;
      }

      const now = performance.now();
      const goingForward = next >= prev;

      // Desktop 6-leaf targets with smooth cascade stagger
      const desktopToFlip: number[] = [];
      for (let i = 0; i < TOTAL_LEAVES; i += 1) {
        const targetAngle = i < next ? -180 : 0;
        targetsRef.current[i] = targetAngle;
        if (Math.abs(anglesRef.current[i] - targetAngle) > 0.1) {
          desktopToFlip.push(i);
        }
      }

      if (!goingForward) {
        desktopToFlip.reverse();
      }

      desktopToFlip.forEach((leafIndex, order) => {
        const current = anglesRef.current[leafIndex];
        const target = targetsRef.current[leafIndex];
        const alreadyUnderway =
          (target === -180 && current < -12) || (target === 0 && current > -168);
        startTimesRef.current[leafIndex] = alreadyUnderway
          ? now
          : now + Math.min(order * CASCADE_STAGGER_MS, 420);
      });

      // Mobile 6-page targets with smooth cascade stagger
      const mobileToFlip: number[] = [];
      for (let i = 0; i < TOTAL_SPREADS; i += 1) {
        const targetAngle = i < next ? MOBILE_OPEN_ANGLE : 0;
        mobileTargetsRef.current[i] = targetAngle;
        if (Math.abs(mobileAnglesRef.current[i] - targetAngle) > 0.1) {
          mobileToFlip.push(i);
        }
      }

      if (!goingForward) {
        mobileToFlip.reverse();
      }

      mobileToFlip.forEach((pageIndex, order) => {
        const current = mobileAnglesRef.current[pageIndex];
        const target = mobileTargetsRef.current[pageIndex];
        const alreadyUnderway =
          (target === MOBILE_OPEN_ANGLE && current < -10) ||
          (target === 0 && current > MOBILE_OPEN_ANGLE + 10);
        mobileStartTimesRef.current[pageIndex] = alreadyUnderway
          ? now
          : now + Math.min(order * 85, 340);
      });

      if (next !== prev && !options?.silent) {
        const involvesCover = prev === 0 || next === 0;
        playPaperSound(involvesCover);
      }

      ensureLoop();
    },
    [
      cancelAutoOpen,
      ensureLoop,
      playPaperSound,
      resetScrollForSpread,
      syncAllDOMImmediate,
      updateUrlHash,
    ],
  );

  const turnNext = useCallback(() => {
    if (spreadRef.current < MAX_SPREAD) {
      goToSpread(spreadRef.current + 1);
    }
  }, [goToSpread]);

  const turnPrev = useCallback(() => {
    if (spreadRef.current > MIN_SPREAD) {
      goToSpread(spreadRef.current - 1);
    }
  }, [goToSpread]);

  // Keep DOM transforms aligned and clean up any active drag/rAF when crossing desktop <-> mobile
  useEffect(() => {
    const hadActiveMotion = rafIdRef.current !== null || dragRef.current !== null;
    dragRef.current = null;
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
      lastFrameRef.current = 0;
    }
    syncAllDOMImmediate(spreadRef.current);
    if (!hadActiveMotion) return;
    const timer = window.setTimeout(() => setIsFlipping(false), 0);
    return () => window.clearTimeout(timer);
  }, [isMobile, syncAllDOMImmediate]);

  // Initial mount choreography: URL hash, reduced-motion, or Grand Auto-Open
  useEffect(() => {
    syncAllDOMImmediate(0);

    const hashSpread = spreadFromHash(window.location.hash);
    if (hashSpread !== null) {
      userInteractedRef.current = true;
      const timer = window.setTimeout(() => {
        goToSpread(hashSpread, { instant: true, silent: true });
      }, 0);
      return () => window.clearTimeout(timer);
    }

    if (reducedMotionRef.current) {
      userInteractedRef.current = true;
      const timer = window.setTimeout(() => {
        goToSpread(1, { instant: true, silent: true });
      }, 0);
      return () => window.clearTimeout(timer);
    }

    const delay = isMobileRef.current ? 350 : 550;
    autoOpenTimerRef.current = window.setTimeout(() => {
      autoOpenTimerRef.current = null;
      if (userInteractedRef.current) return;
      goToSpread(1, { silent: true });

      // Trigger one-time subtle dog-ear beckon after cover finishes opening
      nudgeTimerRef.current = window.setTimeout(() => {
        setHintNudge(true);
        nudgeClearTimerRef.current = window.setTimeout(() => {
          setHintNudge(false);
        }, 1600);
      }, 950);
    }, delay);

    return () => {
      if (autoOpenTimerRef.current !== null) {
        window.clearTimeout(autoOpenTimerRef.current);
      }
      if (nudgeTimerRef.current !== null) {
        window.clearTimeout(nudgeTimerRef.current);
      }
      if (nudgeClearTimerRef.current !== null) {
        window.clearTimeout(nudgeClearTimerRef.current);
      }
    };
  }, [goToSpread, syncAllDOMImmediate]);

  // Hashchange & keyboard navigation
  useEffect(() => {
    const onHashChange = () => {
      const target = spreadFromHash(window.location.hash);
      if (target !== null && target !== spreadRef.current) {
        goToSpread(target);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (drawerOpenRef.current) return;
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;

      const activeEl = document.activeElement;
      if (
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLSelectElement ||
        (activeEl instanceof HTMLElement && activeEl.isContentEditable)
      ) {
        return;
      }

      switch (event.key) {
        case "ArrowRight":
        case "PageDown":
          event.preventDefault();
          turnNext();
          break;
        case "ArrowLeft":
        case "PageUp":
          event.preventDefault();
          turnPrev();
          break;
        case "Home":
          event.preventDefault();
          goToSpread(MIN_SPREAD);
          break;
        case "End":
          event.preventDefault();
          goToSpread(MAX_SPREAD);
          break;
        default:
          break;
      }
    };

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [goToSpread, turnNext, turnPrev]);

  // Cleanup rAF, timers & AudioContext on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const markSuppressClick = useCallback(() => {
    suppressClickRef.current = true;
    if (suppressClickTimerRef.current !== null) {
      window.clearTimeout(suppressClickTimerRef.current);
    }
    suppressClickTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      suppressClickTimerRef.current = null;
    }, 80);
  }, []);

  const onStageClickCapture = useCallback((event: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  // Desktop real-time pointer drag-to-turn
  const onDesktopPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (isMobileRef.current || reducedMotionRef.current) return;
      if (event.button !== 0) return;

      const dogEarDir = getDogEarDirection(event.target);
      if (!dogEarDir && isInteractiveTarget(event.target)) return;

      const assembly = assemblyRef.current;
      if (!assembly) return;

      const rect = assembly.getBoundingClientRect();
      if (rect.width <= 0) return;

      const relX = (event.clientX - rect.left) / rect.width;
      const cur = spreadRef.current;

      let direction: "next" | "prev" | null = null;
      let targetIndex = -1;
      let fromCover = false;

      if (dogEarDir === "next" && cur < MAX_SPREAD) {
        direction = "next";
        targetIndex = cur;
      } else if (dogEarDir === "prev" && cur > MIN_SPREAD) {
        direction = "prev";
        targetIndex = cur - 1;
      } else if (cur === MIN_SPREAD && relX >= 0.48) {
        direction = "next";
        targetIndex = 0;
        fromCover = true;
      } else if (cur > MIN_SPREAD) {
        if (relX >= 0.88 && cur < MAX_SPREAD) {
          direction = "next";
          targetIndex = cur;
        } else if (relX <= 0.12) {
          direction = "prev";
          targetIndex = cur - 1;
        }
      }

      if (!direction || targetIndex < 0 || targetIndex >= TOTAL_LEAVES) return;

      cancelAutoOpen();

      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        samples: [{ x: event.clientX, t: performance.now() }],
        mode: "pending",
        direction,
        targetIndex,
        rectWidth: rect.width,
        fromDogEar: Boolean(dogEarDir),
        fromCover,
      };
    },
    [cancelAutoOpen],
  );

  const onDesktopPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;

      if (drag.mode === "pending") {
        if (Math.hypot(dx, dy) < 6) return;
        if (!drag.fromDogEar && !drag.fromCover && Math.abs(dy) > Math.abs(dx) * 1.15) {
          drag.mode = "scroll";
          return;
        }
        if (!drag.fromDogEar) {
          const matchesDirection =
            (drag.direction === "next" && dx < -6) ||
            (drag.direction === "prev" && dx > 6);
          if (!matchesDirection) {
            drag.mode = "scroll";
            return;
          }
        }
        drag.mode = "turn";
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore if capture is unsupported
        }
        setIsFlipping(true);
      }

      if (drag.mode !== "turn") return;

      const now = performance.now();
      drag.samples.push({ x: event.clientX, t: now });
      if (drag.samples.length > 8) {
        drag.samples.shift();
      }

      const travel = Math.max(240, drag.rectWidth * 0.72);
      let p = 0;
      if (drag.direction === "next") {
        p = Math.min(1, Math.max(0, (drag.startX - event.clientX) / travel));
      } else {
        p = Math.min(1, Math.max(0, 1 - (event.clientX - drag.startX) / travel));
      }

      anglesRef.current[drag.targetIndex] = -p * 180;
      velocitiesRef.current[drag.targetIndex] = 0;
      startTimesRef.current[drag.targetIndex] = 0;
      applyDesktopDOM(now);
    },
    [applyDesktopDOM],
  );

  const finishDesktopDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      dragRef.current = null;

      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore
      }

      if (drag.mode !== "turn") {
        return;
      }

      markSuppressClick();

      const leafIdx = drag.targetIndex;
      const p = Math.min(1, Math.max(0, -anglesRef.current[leafIdx] / 180));
      const vx = cancelled ? 0 : computePointerVelocity(drag.samples); // px/ms
      const travel = Math.max(240, drag.rectWidth * 0.72);

      // Convert px/ms to deg/s angular momentum
      const angularVel = Math.max(-720, Math.min(720, (vx / travel) * 180 * 1000));
      velocitiesRef.current[leafIdx] = angularVel;

      if (!cancelled && drag.direction === "next") {
        const shouldCommit = p > 0.34 || vx < -0.45;
        if (shouldCommit) {
          goToSpread(spreadRef.current + 1);
          velocitiesRef.current[leafIdx] = Math.min(angularVel, -120);
        } else {
          targetsRef.current[leafIdx] = 0;
          startTimesRef.current[leafIdx] = 0;
          ensureLoop();
        }
      } else if (!cancelled && drag.direction === "prev") {
        const shouldCommit = p < 0.66 || vx > 0.45;
        if (shouldCommit) {
          goToSpread(spreadRef.current - 1);
          velocitiesRef.current[leafIdx] = Math.max(angularVel, 120);
        } else {
          targetsRef.current[leafIdx] = -180;
          startTimesRef.current[leafIdx] = 0;
          ensureLoop();
        }
      } else {
        targetsRef.current[leafIdx] = leafIdx < spreadRef.current ? -180 : 0;
        startTimesRef.current[leafIdx] = 0;
        ensureLoop();
      }
    },
    [ensureLoop, goToSpread, markSuppressClick],
  );

  const onDesktopPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => finishDesktopDrag(event, false),
    [finishDesktopDrag],
  );

  const onDesktopPointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => finishDesktopDrag(event, true),
    [finishDesktopDrag],
  );

  // Mobile swipe with strict Vertical Scroll Lock Threshold
  const onMobilePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!isMobileRef.current || reducedMotionRef.current) return;
      if (event.button !== 0) return;
      if (isInteractiveTarget(event.target)) return;

      const stage = mobileStageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0) return;

      cancelAutoOpen();

      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        samples: [{ x: event.clientX, t: performance.now() }],
        mode: "pending",
        direction: "next",
        targetIndex: -1,
        rectWidth: rect.width,
        fromDogEar: false,
        fromCover: spreadRef.current === MIN_SPREAD,
      };
    },
    [cancelAutoOpen],
  );

  const onMobilePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const dist = Math.hypot(dx, dy);

      if (drag.mode === "pending") {
        if (dist <= 10) return;

        // Vertical scroll lock threshold: let native vertical scroll win easily
        if (Math.abs(dy) >= Math.abs(dx) * 0.85) {
          drag.mode = "scroll";
          return;
        }

        if (Math.abs(dx) > Math.abs(dy) * 1.15) {
          const cur = spreadRef.current;
          let nextIdx = -1;
          if (dx < 0 && cur < MAX_SPREAD) {
            drag.direction = "next";
            drag.targetIndex = cur;
            drag.mode = "turn";
            nextIdx = cur + 1;
          } else if (dx > 0 && cur > MIN_SPREAD) {
            drag.direction = "prev";
            drag.targetIndex = cur - 1;
            drag.mode = "turn";
            nextIdx = cur - 1;
          } else {
            drag.mode = "scroll";
            return;
          }

          if (nextIdx >= MIN_SPREAD && nextIdx <= MAX_SPREAD) {
            resetScrollForSpread(nextIdx);
          }

          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Ignore
          }
          setIsFlipping(true);
        } else {
          return;
        }
      }

      if (drag.mode !== "turn" || drag.targetIndex < 0) return;

      const now = performance.now();
      drag.samples.push({ x: event.clientX, t: now });
      if (drag.samples.length > 8) {
        drag.samples.shift();
      }

      const travel = Math.max(200, drag.rectWidth * 0.85);
      let p = 0;
      if (drag.direction === "next") {
        p = Math.min(1, Math.max(0, (drag.startX - event.clientX) / travel));
      } else {
        p = Math.min(1, Math.max(0, 1 - (event.clientX - drag.startX) / travel));
      }

      mobileAnglesRef.current[drag.targetIndex] = p * MOBILE_OPEN_ANGLE;
      mobileVelocitiesRef.current[drag.targetIndex] = 0;
      mobileStartTimesRef.current[drag.targetIndex] = 0;
      applyMobileDOM(now);
    },
    [applyMobileDOM, resetScrollForSpread],
  );

  const finishMobileDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      dragRef.current = null;

      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore
      }

      if (drag.mode !== "turn" || drag.targetIndex < 0) {
        return;
      }

      markSuppressClick();

      const idx = drag.targetIndex;
      const p = Math.min(1, Math.max(0, mobileAnglesRef.current[idx] / MOBILE_OPEN_ANGLE));
      const vx = cancelled ? 0 : computePointerVelocity(drag.samples);
      const travel = Math.max(200, drag.rectWidth * 0.85);
      const angularVel = Math.max(-620, Math.min(620, (vx / travel) * Math.abs(MOBILE_OPEN_ANGLE) * 1000));
      mobileVelocitiesRef.current[idx] = angularVel;

      if (!cancelled && drag.direction === "next") {
        if (p > 0.3 || vx < -0.4) {
          goToSpread(spreadRef.current + 1);
          mobileVelocitiesRef.current[idx] = Math.min(angularVel, -100);
        } else {
          mobileTargetsRef.current[idx] = 0;
          mobileStartTimesRef.current[idx] = 0;
          ensureLoop();
        }
      } else if (!cancelled && drag.direction === "prev") {
        if (p < 0.7 || vx > 0.4) {
          goToSpread(spreadRef.current - 1);
          mobileVelocitiesRef.current[idx] = Math.max(angularVel, 100);
        } else {
          mobileTargetsRef.current[idx] = MOBILE_OPEN_ANGLE;
          mobileStartTimesRef.current[idx] = 0;
          ensureLoop();
        }
      } else {
        mobileTargetsRef.current[idx] = idx < spreadRef.current ? MOBILE_OPEN_ANGLE : 0;
        mobileStartTimesRef.current[idx] = 0;
        ensureLoop();
      }
    },
    [ensureLoop, goToSpread, markSuppressClick],
  );

  const onMobilePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => finishMobileDrag(event, false),
    [finishMobileDrag],
  );

  const onMobilePointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => finishMobileDrag(event, true),
    [finishMobileDrag],
  );

  const leafRefCallbacks = useMemo(
    () =>
      Array.from({ length: TOTAL_LEAVES }, (_, index) => (el: HTMLDivElement | null) => {
        leafRefs.current[index] = el;
        if (el) {
          const now = typeof performance !== "undefined" ? performance.now() : 0;
          applyDesktopDOM(now);
        }
      }),
    [applyDesktopDOM],
  );

  const mobilePageRefCallbacks = useMemo(
    () =>
      Array.from({ length: TOTAL_SPREADS }, (_, index) => (el: HTMLDivElement | null) => {
        mobilePageRefs.current[index] = el;
        if (el) {
          const now = typeof performance !== "undefined" ? performance.now() : 0;
          applyMobileDOM(now);
        }
      }),
    [applyMobileDOM],
  );

  return {
    spread,
    isMobile,
    prefersReducedMotion,
    isFlipping,
    hasOpened,
    hintNudge,
    soundEnabled,
    toggleSound,
    goToSpread,
    turnNext,
    turnPrev,
    leafRefCallbacks,
    mobilePageRefCallbacks,
    assemblyRef,
    mobileStageRef,
    onDesktopPointerDown,
    onDesktopPointerMove,
    onDesktopPointerUp,
    onDesktopPointerCancel,
    onMobilePointerDown,
    onMobilePointerMove,
    onMobilePointerUp,
    onMobilePointerCancel,
    onStageClickCapture,
  };
}
