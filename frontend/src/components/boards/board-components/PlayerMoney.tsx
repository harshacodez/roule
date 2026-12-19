import { useEffect, useRef, useState, useMemo } from "react";
import { animate, Presence, tweenNumber, easeOutCubic } from "@/lib/motion";
import { usePerformanceFeatures } from "@/hooks/useOptimizedAnimation";

export default function PlayerMoney({
  money,
  intensity = 1,
}: {
  money: number;
  intensity?: number;
}) {
  const perf = usePerformanceFeatures();
  const [display, setDisplay] = useState(money);
  const prevRef = useRef(money);
  const [delta, setDelta] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const shakeRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  const nf = useMemo(() => new Intl.NumberFormat(), []);
  const effectiveIntensity = intensity * perf.moneyAnimationIntensity;

  useEffect(() => {
    const prev = prevRef.current;
    if (money === prev) return;

    const diff = money - prev;
    setDelta(diff);

    if (!perf.enableAnimations) {
      setDisplay(money);
      prevRef.current = money;
      setTimeout(() => setDelta(0), 200);
      return;
    }

    const baseDuration = perf.enableMoneyShake ? 1.1 : 0.4;
    const duration = Math.min(
      baseDuration,
      0.12 + Math.abs(diff) * 0.015 * Math.max(0.6, effectiveIntensity)
    );

    const stop = tweenNumber(
      prev,
      money,
      duration,
      easeOutCubic,
      (v) => setDisplay(Math.round(v)),
      () => {
        prevRef.current = money;
        setTimeout(() => setDelta(0), 300);
      }
    );

    if (perf.enableMoneyParticles) setBurstKey((k) => k + 1);
    return stop;
  }, [money, effectiveIntensity, perf.enableAnimations, perf.enableMoneyShake, perf.enableMoneyParticles]);

  useEffect(() => {
    if (!perf.enableAnimations || !shakeRef.current) return;
    if (delta !== 0 && perf.enableMoneyShake) {
      animate(
        shakeRef.current,
        { transform: ["translateX(0px)", "translateX(-6px)", "translateX(4px)", "translateX(-3px)", "translateX(2px)", "translateX(0px)"] },
        { duration: 0.46, easing: "ease-out" }
      );
    } else {
      animate(shakeRef.current, { transform: "translateX(0)" }, { duration: 0 });
    }
  }, [delta, perf.enableAnimations, perf.enableMoneyShake]);

  useEffect(() => {
    if (!glowRef.current || !perf.enableMoneyGlow) return;
    animate(glowRef.current, { opacity: delta !== 0 ? 0.95 : 0 }, { duration: 0.45 });
  }, [delta, perf.enableMoneyGlow]);

  useEffect(() => {
    if (!numberRef.current) return;
    if (delta !== 0 && perf.enableMoneyShake) {
      animate(numberRef.current, { transform: ["scale(1.12)", "scale(1)"] }, { duration: 0.6 });
    } else {
      animate(numberRef.current, { transform: "scale(1)" }, { duration: 0.2 });
    }
  }, [delta, perf.enableMoneyShake]);

  const signClass = delta > 0 ? "text-emerald-300" : "text-rose-300";

  const particleCount =
    !perf.enableMoneyParticles || delta === 0
      ? 0
      : Math.min(8, Math.max(4, Math.round((4 * Math.abs(delta)) / (100 * Math.max(1, effectiveIntensity)))));

  if (!perf.enableAnimations) {
    return (
      <span className="font-extrabold text-xs select-none mr-2">
        ${nf.format(display)}
      </span>
    );
  }

  return (
    <div ref={shakeRef} className="relative inline-flex items-center" style={{ willChange: "transform" }}>
      {perf.enableMoneyGlow && (
        <div
          ref={glowRef}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full"
          style={{
            width: 160,
            height: 64,
            background:
              delta > 0
                ? "radial-gradient(circle at 50% 40%, rgba(16,185,129,0.25), rgba(16,185,129,0.06) 40%, transparent 60%)"
                : "radial-gradient(circle at 50% 40%, rgba(244,63,94,0.18), rgba(244,63,94,0.05) 36%, transparent 60%)",
            filter: "blur(22px)",
            opacity: 0,
            willChange: "opacity",
          }}
        />
      )}

      <span
        ref={numberRef}
        className={`font-extrabold text-xs select-none mr-2 ${
          delta > 0 ? "text-emerald-200" : delta < 0 ? "text-rose-200" : ""
        }`}
        style={{
          textShadow: delta !== 0 && perf.enableMoneyGlow ? "0 8px 26px rgba(0,0,0,0.28)" : "",
          willChange: "transform",
        }}
        aria-live="polite"
      >
        ${nf.format(display)}
      </span>

      {perf.enableMoneyShake && (
        <div className="relative">
          <Presence visible={delta !== 0}>
            <DeltaBadge delta={delta} signClass={signClass} nf={nf} />
          </Presence>
        </div>
      )}

      {!perf.enableMoneyShake && delta !== 0 && (
        <span className={`text-xs font-bold ml-1 ${signClass}`}>{delta > 0 ? "↑" : "↓"}</span>
      )}

      {perf.enableMoneyParticles && particleCount > 0 && (
        <div className="absolute left-0 top-0 pointer-events-none">
          <ParticleBurst key={burstKey} count={particleCount} up={delta > 0} intensity={effectiveIntensity} />
        </div>
      )}
    </div>
  );
}

function DeltaBadge({
  delta,
  signClass,
  nf,
}: {
  delta: number;
  signClass: string;
  nf: Intl.NumberFormat;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) {
      animate(ref.current, { opacity: 1, transform: "translateY(-44px) scale(1.02)" }, { duration: 0.3 });
    }
  }, []);
  return (
    <span
      ref={ref}
      className={`absolute left-full ml-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold bg-black/40 backdrop-blur-sm shadow-lg ${signClass}`}
      style={{ opacity: 0, transform: "translateY(6px) scale(0.9)", willChange: "transform, opacity", WebkitBackdropFilter: "blur(6px)" }}
      aria-hidden
    >
      {delta > 0 ? `+${nf.format(delta)}` : `-${nf.format(Math.abs(delta))}`}
    </span>
  );
}

function ParticleBurst({ count = 6, up = true, intensity = 1 }) {
  const seeds = useMemo(
    () =>
      Array.from({ length: count }).map(() => ({
        x: (Math.random() - 0.5) * 140 * Math.min(1.2, intensity),
        y: (Math.random() * 68 + 36) * (up ? -1 : 1) * (0.9 + Math.random() * 0.6),
        rot: Math.round(Math.random() * 360) * (Math.random() > 0.5 ? 1 : -1),
        delay: Math.random() * 0.08,
        scale: 0.75 + Math.random() * 0.9,
        dur: 0.75 + Math.random() * 0.25,
      })),
    [count, up, intensity]
  );

  const [show, setShow] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), Math.max(...seeds.map((s) => s.dur)) * 1000 + 150);
    return () => clearTimeout(t);
  }, [seeds]);

  if (!show) return null;

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: 48,
        top: -10,
        width: 0,
        height: 0,
        pointerEvents: "none",
        overflow: "visible",
      }}
    >
      {seeds.map((s, i) => (
        <ParticleCoin key={i} {...s} />
      ))}
    </div>
  );
}

function ParticleCoin({
  x,
  y,
  rot,
  delay,
  scale,
  dur,
}: {
  x: number;
  y: number;
  rot: number;
  delay: number;
  scale: number;
  dur: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    animate(
      ref.current,
      {
        opacity: [1, 1, 0],
        transform: [`translate(0, 0) scale(0.2) rotate(0deg)`, `translate(${x}px, ${y}px) scale(${scale}) rotate(${rot}deg)`],
      },
      { delay, duration: dur, easing: [0.16, 1, 0.22, 1] }
    );
  }, [x, y, rot, delay, scale, dur]);
  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transformOrigin: "center",
        willChange: "transform, opacity",
        opacity: 0,
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.18))" }}>
        <circle cx="12" cy="12" r="9" fill="#FFD166" />
        <path d="M8 12h8" stroke="#A16207" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
