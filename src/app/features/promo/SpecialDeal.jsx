import { Clock, Pause, Play, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";

const INITIAL = 3599;

function SpecialDeal({ onClose }) {
  const [seconds, setSeconds] = useState(INITIAL);
  const [running, setRunning] = useState(true);
  const expired = seconds === 0;

  useEffect(() => {
    if (!running || expired) return;

    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [running, seconds, expired]);

  const restart = () => {
    setSeconds(INITIAL);

    if (expired) setRunning(true);
  };

  const format = (s) => {
    const h = Math.floor(s / 3600);
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  return (
    <div className="rounded-md bg-linear-to-br from-red-700 to-rose-500/80 px-4 py-3 text-sm">
      <div className="font-semibold text-white flex gap-2">
        <Clock size={20} />
        Special Deal
        <button
          type="button"
          onClick={() => onClose?.()}
          aria-label="Закрыть баннер"
          className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:border-white hover:bg-white hover:text-neutral-900"
        >
          <X size={18} strokeWidth={2} />
        </button>
      </div>
      <span className="flex text-white text-left w-[150px] pt-2">
        Register now to unlock exclusive offers and discounts
      </span>
      <div className="mt-1 text-white pt-2">
        Offer expires in:{" "}
        <span className={expired ? "font-semibold" : "font-bold tabular-nums"}>
          {expired ? "Таймер истёк" : format(seconds)}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/20 pt-3">
        <button
          type="button"
          onClick={() => setRunning((prev) => !prev)}
          disabled={expired}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-900 bg-black px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:bg-neutral-900 disabled:cursor-not-allowed disabled:border-white/25 disabled:bg-neutral-800/50 disabled:text-white/45"
        >
          {running ? (
            <>
              <Pause size={14} strokeWidth={2} />
              Стоп
            </>
          ) : (
            <>
              <Play size={14} strokeWidth={2} />
              Возобновить
            </>
          )}
        </button>
        <button
          type="button"
          onClick={restart}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-neutral-900 shadow-sm transition ${
            expired
              ? "border-2 border-white bg-white font-bold ring-2 ring-white/90 hover:bg-neutral-100"
              : "border border-neutral-900 bg-white font-semibold hover:bg-neutral-100"
          }`}
        >
          <RotateCcw size={14} strokeWidth={2} />
          Рестарт
        </button>
      </div>
    </div>
  );
}

export default SpecialDeal;
