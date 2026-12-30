import { useEffect, useState } from 'react';

// Returns how many seconds have passed since the component appeared.
export function useSecondsTimer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const intervalId = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return seconds;
}
