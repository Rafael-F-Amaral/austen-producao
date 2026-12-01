import { useEffect, useState } from 'react';
import { formatProductionTime } from '../../domain/tempoProducao';

interface LiveElapsedTimerProps {
  isSessionActive: boolean;
  earliestStart: Date | null;
  baseMs: number;
  hojeIso: string;
}

export function LiveElapsedTimer({
  isSessionActive,
  earliestStart,
  baseMs,
  hojeIso,
}: LiveElapsedTimerProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!isSessionActive || !earliestStart) return;
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, [isSessionActive, earliestStart]);

  if (isSessionActive && earliestStart) {
    let diffMs = Math.max(0, now.getTime() - earliestStart.getTime());
    const dAlmocoStart = new Date(`${hojeIso}T12:00:00`);
    if (now.getTime() > dAlmocoStart.getTime() && earliestStart.getTime() < dAlmocoStart.getTime()) {
      diffMs = Math.max(0, diffMs - 80 * 60 * 1000);
    }
    return <>{formatProductionTime(diffMs)}</>;
  }

  return <>{formatProductionTime(baseMs)}</>;
}
