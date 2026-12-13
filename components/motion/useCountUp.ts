import { useEffect, useState } from 'react';

export function useCountUp(target: number, duration = 900): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf: ReturnType<typeof setTimeout>;
    const start = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = setTimeout(tick, 16);
    };
    tick();
    return () => clearTimeout(raf);
  }, [target, duration]);
  return value;
}