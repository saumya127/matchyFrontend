import { useEffect, useRef, useState } from "react";
import { recordPageView } from "../services/stats.js";

const MIN_DIGITS = 6;
const STEP_MS = 150;
const STAGGER_MS = 110;
const REPLAY_LOCK_MS = 2600;

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

function Half({ position, fold, value }) {
  return <span className={`flap-half flap-${position}${fold ? ` flap-fold-${position}` : ""}`}><span>{value}</span></span>;
}

// One split-flap cell. It starts on 0 and flips forward one digit at a time until it reaches its target, like a departures board settling.
function FlapDigit({ target, delay, run }) {
  const [flip, setFlip] = useState({ from: 0, to: 0 });
  const started = useRef(false);

  useEffect(() => {
    started.current = false;
    const start = prefersReducedMotion() ? target : 0;
    setFlip({ from: start, to: start });
  }, [run, target]);

  useEffect(() => {
    if (flip.to === target) return undefined;
    const wait = started.current ? STEP_MS : delay;
    const timer = setTimeout(() => {
      started.current = true;
      setFlip(({ to }) => ({ from: to, to: (to + 1) % 10 }));
    }, wait);
    return () => clearTimeout(timer);
  }, [flip, target, delay]);

  const flipping = flip.from !== flip.to;
  return (
    <span className="flap">
      <Half position="top" value={flip.to} />
      <Half position="bottom" value={flip.from} />
      {flipping && <Half key={`t${run}-${flip.to}`} position="top" fold value={flip.from} />}
      {flipping && <Half key={`b${run}-${flip.to}`} position="bottom" fold value={flip.to} />}
    </span>
  );
}

export function PageViewCounter() {
  const [count, setCount] = useState(null);
  const [run, setRun] = useState(0);
  const locked = useRef(false);

  useEffect(() => {
    let mounted = true;
    recordPageView().then((value) => mounted && setCount(value)).catch(() => {});
    return () => { mounted = false; };
  }, []);

  // Hover or tap the board to watch it settle again.
  function replay() {
    if (locked.current) return;
    locked.current = true;
    setRun((value) => value + 1);
    setTimeout(() => { locked.current = false; }, REPLAY_LOCK_MS);
  }

  if (count == null) return null;
  const digits = String(count).padStart(MIN_DIGITS, "0").split("").map(Number);

  return (
    <button
      type="button"
      onClick={replay}
      onMouseEnter={replay}
      aria-label={`This page has been opened ${count.toLocaleString()} times`}
      className="group inline-flex items-center gap-2 font-mono text-[10.5px] text-muted-foreground"
    >
      <span aria-hidden>opened</span>
      <span aria-hidden className="inline-flex gap-[2px] text-[11px]">
        {digits.map((digit, index) => <FlapDigit key={digits.length - index} target={digit} delay={index * STAGGER_MS} run={run} />)}
      </span>
      <span aria-hidden>times</span>
    </button>
  );
}
