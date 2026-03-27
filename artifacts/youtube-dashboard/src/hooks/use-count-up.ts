import { useState, useEffect } from 'react';

export function useCountUp(endValue: string | number, duration: number = 1.2) {
  const [count, setCount] = useState<string | number>(0);

  useEffect(() => {
    // If it's a string that includes letters we can't parse easily (like "Mega"), just return it
    if (typeof endValue === 'string' && isNaN(Number(endValue.replace(/[^0-9.-]+/g, "")))) {
      setCount(endValue);
      return;
    }

    const strVal = String(endValue);
    const numMatch = strVal.match(/^[+-]?\d+(?:\.\d+)?/);
    if (!numMatch) {
      setCount(endValue);
      return;
    }

    const numPart = parseFloat(numMatch[0]);
    const suffix = strVal.substring(numMatch[0].length);

    let startTime: number | null = null;
    let animationFrame: number;

    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
      
      // Easing out function
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentNum = numPart * easeOut;
      
      // Keep same number of decimal places as target
      const decimals = (numMatch[0].split('.')[1] || '').length;
      setCount(currentNum.toFixed(decimals) + suffix);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(endValue);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [endValue, duration]);

  return count;
}
