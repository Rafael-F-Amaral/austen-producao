import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Zap } from 'lucide-react';

interface Props {
  value: string; // "HH:MM"
  onChange: (value: string) => void;
  label?: string;
  sublabel?: string;
  compact?: boolean;
}

export default function CustomTimePick({ value, onChange, label, sublabel, compact }: Props) {
  const [hours, setHours] = useState<string>(() => {
    if (value && value.includes(':')) return value.split(':')[0].padStart(2, '0');
    const now = new Date();
    return now.getHours().toString().padStart(2, '0');
  });

  const [minutes, setMinutes] = useState<string>(() => {
    if (value && value.includes(':')) return value.split(':')[1].padStart(2, '0');
    const now = new Date();
    return now.getMinutes().toString().padStart(2, '0');
  });

  const [prevValue, setPrevValue] = useState(value);
  if (prevValue !== value) {
    setPrevValue(value);
    if (value && value.includes(':')) {
      const [h, m] = value.split(':');
      if (h) setHours(h.padStart(2, '0'));
      if (m) setMinutes(m.padStart(2, '0'));
    }
  }

  const hoursRef = useRef(hours);
  const minutesRef = useRef(minutes);
  useEffect(() => {
    hoursRef.current = hours;
    minutesRef.current = minutes;
  }, [hours, minutes]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const touchResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTouchRef = useRef(false);
  const lastWheelTimeRef = useRef(0);
  const lastClickTimeRef = useRef(0);

  const touchStartYRef = useRef<number | null>(null);
  const touchStartValRef = useRef<number>(0);
  const touchLastStepsRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (touchResetTimerRef.current) clearTimeout(touchResetTimerRef.current);
    };
  }, []);

  const commitTime = (h: string, m: string) => {
    setHours(h);
    setMinutes(m);
    onChange(`${h}:${m}`);
  };

  const adjustHour = (delta: number) => {
    let numH = parseInt(hoursRef.current, 10);
    if (isNaN(numH)) numH = 0;
    numH = (numH + delta + 24) % 24;
    const formattedH = numH.toString().padStart(2, '0');
    setHours(formattedH);
    onChange(`${formattedH}:${minutesRef.current}`);
  };

  const adjustMinute = (delta: number) => {
    let numM = parseInt(minutesRef.current, 10);
    if (isNaN(numM)) numM = 0;
    numM = (numM + delta + 60) % 60;
    const formattedM = numM.toString().padStart(2, '0');
    setMinutes(formattedM);
    onChange(`${hoursRef.current}:${formattedM}`);
  };

  const stopRepeat = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    timerRef.current = null;
    intervalRef.current = null;
    if (touchResetTimerRef.current) clearTimeout(touchResetTimerRef.current);
    touchResetTimerRef.current = setTimeout(() => {
      isTouchRef.current = false;
    }, 800);
  };

  const startRepeat = (type: 'h' | 'm', delta: number) => {
    const now = Date.now();
    if (now - lastClickTimeRef.current < 267) {
      return;
    }
    lastClickTimeRef.current = now;

    if (type === 'h') adjustHour(delta);
    else adjustMinute(delta);

    stopRepeat();
    timerRef.current = setTimeout(() => {
      intervalRef.current = setInterval(() => {
        if (type === 'h') adjustHour(delta);
        else adjustMinute(delta);
      }, 250);
    }, 800);
  };

  const handleButtonTouchStart = (type: 'h' | 'm', delta: number, e: React.TouchEvent) => {
    if (e.cancelable) e.preventDefault();
    isTouchRef.current = true;
    startRepeat(type, delta);
  };

  const handleButtonMouseDown = (type: 'h' | 'm', delta: number) => {
    if (isTouchRef.current) return;
    if (Date.now() - lastClickTimeRef.current < 333) return;
    startRepeat(type, delta);
  };

  const setTimeNow = () => {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    commitTime(h, m);
  };

  const handleTouchStart = (type: 'h' | 'm', e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartYRef.current = touch.clientY;
    touchStartValRef.current =
      type === 'h' ? parseInt(hoursRef.current, 10) : parseInt(minutesRef.current, 10);
    touchLastStepsRef.current = 0;
  };

  const handleTouchMove = (type: 'h' | 'm', e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const touch = e.touches[0];
    const deltaY = touchStartYRef.current - touch.clientY;
    const stepSize = 40;
    const steps = Math.trunc(deltaY / stepSize);

    if (steps !== touchLastStepsRef.current) {
      touchLastStepsRef.current = steps;
      if (type === 'h') {
        const base = touchStartValRef.current;
        const newH = ((((base + steps) % 24) + 24) % 24).toString().padStart(2, '0');
        setHours(newH);
        onChange(`${newH}:${minutesRef.current}`);
      } else {
        const base = touchStartValRef.current;
        const newM = ((((base + steps) % 60) + 60) % 60).toString().padStart(2, '0');
        setMinutes(newM);
        onChange(`${hoursRef.current}:${newM}`);
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartYRef.current = null;
    touchStartValRef.current = 0;
    touchLastStepsRef.current = 0;
  };

  const handleWheel = (type: 'h' | 'm', e: React.WheelEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastWheelTimeRef.current < 167) return;
    lastWheelTimeRef.current = now;
    const dir = e.deltaY < 0 ? 1 : -1;
    if (type === 'h') adjustHour(dir);
    else adjustMinute(dir);
  };

  return (
    <div className={`w-full ${compact ? 'space-y-1.5' : 'space-y-2'} select-none`}>
      {label && (
        <div className="flex items-end justify-between">
          <label className="text-[14px] sm:text-[16px] font-mono uppercase tracking-wider text-white font-black block">
            {label}
          </label>
          {sublabel && (
            <span className="text-[11px] sm:text-[13px] text-emerald-400 font-mono font-bold">
              {sublabel}
            </span>
          )}
        </div>
      )}

      <div className="flex items-stretch gap-2">
        <div
          className={`flex-1 bg-zinc-950/90 border border-zinc-800 ${
            compact ? 'rounded-xl p-1.5' : 'rounded-2xl p-2'
          } flex items-center justify-center gap-1.5 sm:gap-2 shadow-inner`}
        >
          {/* COLUNA 1: HORA */}
          <div
            className={`flex-1 ${
              compact ? 'max-w-[90px]' : 'max-w-[105px]'
            } flex flex-col items-center bg-zinc-900/90 border border-zinc-700/80 ${
              compact ? 'rounded-lg' : 'rounded-xl'
            } overflow-hidden shadow-inner`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onMouseDown={() => handleButtonMouseDown('h', 1)}
              onMouseUp={stopRepeat}
              onMouseLeave={stopRepeat}
              onTouchStart={(e) => handleButtonTouchStart('h', 1, e)}
              onTouchEnd={stopRepeat}
              onTouchCancel={stopRepeat}
              className={`w-full ${
                compact ? 'h-6 sm:h-6.5' : 'h-7 sm:h-8'
              } bg-zinc-800/80 hover:bg-zinc-700 active:bg-emerald-600 active:text-black text-zinc-300 flex items-center justify-center transition-all cursor-pointer border-b border-zinc-700/60`}
              title="Aumentar hora (+1)"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <ChevronUp size={compact ? 16 : 18} className="stroke-[3]" />
            </button>

            <div
              onTouchStart={(e) => handleTouchStart('h', e)}
              onTouchMove={(e) => handleTouchMove('h', e)}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
              onWheel={(e) => handleWheel('h', e)}
              className={`w-full ${
                compact ? 'py-0.5 sm:py-1' : 'py-1 sm:py-2'
              } flex flex-col items-center justify-center cursor-ns-resize bg-zinc-950/40 hover:bg-zinc-900/50 transition-colors`}
              style={{ touchAction: 'none' }}
              title="Arraste o dedo para cima ou para baixo para alterar a hora"
            >
              <span
                className={`font-mono ${
                  compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
                } font-black text-emerald-400 tracking-wider leading-tight`}
              >
                {hours}
              </span>
              <span className="text-[8px] font-mono font-bold uppercase text-zinc-500 tracking-widest">
                Hora
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onMouseDown={() => handleButtonMouseDown('h', -1)}
              onMouseUp={stopRepeat}
              onMouseLeave={stopRepeat}
              onTouchStart={(e) => handleButtonTouchStart('h', -1, e)}
              onTouchEnd={stopRepeat}
              onTouchCancel={stopRepeat}
              className={`w-full ${
                compact ? 'h-6 sm:h-6.5' : 'h-7 sm:h-8'
              } bg-zinc-800/80 hover:bg-zinc-700 active:bg-emerald-600 active:text-black text-zinc-300 flex items-center justify-center transition-all cursor-pointer border-t border-zinc-700/60`}
              title="Diminuir hora (-1)"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <ChevronDown size={compact ? 16 : 18} className="stroke-[3]" />
            </button>
          </div>

          <span
            className={`font-mono ${
              compact ? 'text-2xl sm:text-3xl pb-1' : 'text-3xl sm:text-4xl pb-2'
            } font-black text-zinc-500 animate-pulse shrink-0`}
          >
            :
          </span>

          {/* COLUNA 2: MINUTO */}
          <div
            className={`flex-1 ${
              compact ? 'max-w-[90px]' : 'max-w-[105px]'
            } flex flex-col items-center bg-zinc-900/90 border border-zinc-700/80 ${
              compact ? 'rounded-lg' : 'rounded-xl'
            } overflow-hidden shadow-inner`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onMouseDown={() => handleButtonMouseDown('m', 1)}
              onMouseUp={stopRepeat}
              onMouseLeave={stopRepeat}
              onTouchStart={(e) => handleButtonTouchStart('m', 1, e)}
              onTouchEnd={stopRepeat}
              onTouchCancel={stopRepeat}
              className={`w-full ${
                compact ? 'h-6 sm:h-6.5' : 'h-7 sm:h-8'
              } bg-zinc-800/80 hover:bg-zinc-700 active:bg-emerald-600 active:text-black text-zinc-300 flex items-center justify-center transition-all cursor-pointer border-b border-zinc-700/60`}
              title="Aumentar minuto (+1)"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <ChevronUp size={compact ? 16 : 18} className="stroke-[3]" />
            </button>

            <div
              onTouchStart={(e) => handleTouchStart('m', e)}
              onTouchMove={(e) => handleTouchMove('m', e)}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
              onWheel={(e) => handleWheel('m', e)}
              className={`w-full ${
                compact ? 'py-0.5 sm:py-1' : 'py-1 sm:py-2'
              } flex flex-col items-center justify-center cursor-ns-resize bg-zinc-950/40 hover:bg-zinc-900/50 transition-colors`}
              style={{ touchAction: 'none' }}
              title="Arraste o dedo para cima ou para baixo para alterar o minuto"
            >
              <span
                className={`font-mono ${
                  compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
                } font-black text-emerald-400 tracking-wider leading-tight`}
              >
                {minutes}
              </span>
              <span className="text-[8px] font-mono font-bold uppercase text-zinc-500 tracking-widest">
                Minuto
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onMouseDown={() => handleButtonMouseDown('m', -1)}
              onMouseUp={stopRepeat}
              onMouseLeave={stopRepeat}
              onTouchStart={(e) => handleButtonTouchStart('m', -1, e)}
              onTouchEnd={stopRepeat}
              onTouchCancel={stopRepeat}
              className={`w-full ${
                compact ? 'h-6 sm:h-6.5' : 'h-7 sm:h-8'
              } bg-zinc-800/80 hover:bg-zinc-700 active:bg-emerald-600 active:text-black text-zinc-300 flex items-center justify-center transition-all cursor-pointer border-t border-zinc-700/60`}
              title="Diminuir minuto (-1)"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <ChevronDown size={compact ? 16 : 18} className="stroke-[3]" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={setTimeNow}
          className={`${
            compact ? 'w-16 sm:w-20 text-[10px] sm:text-xs rounded-xl' : 'w-20 sm:w-24 text-xs rounded-2xl'
          } bg-gradient-to-b from-emerald-600 to-emerald-800 hover:from-emerald-500 hover:to-emerald-700 active:scale-95 text-white font-mono font-black uppercase flex flex-col items-center justify-center gap-1 shadow-md shadow-emerald-950/50 shrink-0 border border-emerald-500/60 transition-all cursor-pointer select-none`}
          title="Definir para o horário atual exato"
          style={{ WebkitTapHighlightColor: 'transparent' }}
        >
          <Zap size={compact ? 18 : 22} className="text-emerald-200 fill-emerald-200 animate-pulse" />
          <span className="tracking-wider">Agora</span>
        </button>
      </div>

      <div className={`grid grid-cols-4 ${compact ? 'gap-1 pt-0.5' : 'gap-1.5 pt-0.5'} font-mono`}>
        {[
          { label: '07:00', h: '07', m: '00' },
          { label: '12:30', h: '12', m: '30' },
          { label: '13:30', h: '13', m: '30' },
          { label: '17:00', h: '17', m: '00' },
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => commitTime(preset.h, preset.m)}
            className={`${
              compact ? 'py-1 text-[11px] rounded-md' : 'py-1.5 text-xs rounded-lg'
            } font-black uppercase border transition-all cursor-pointer active:scale-95 ${
              hours === preset.h && minutes === preset.m
                ? 'bg-emerald-600 border-emerald-400 text-white shadow-sm ring-1 ring-emerald-400'
                : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
