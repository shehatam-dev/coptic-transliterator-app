// "Today" for the Calendar, as a local 'YYYY-MM-DD', or null while prerendering.
//
// Render purity (the React Compiler lint rules): no Date during render. useSyncExternalStore reads the clock in
// getSnapshot, which React calls, and re-reads it at local midnight and whenever the app comes back to the
// foreground (an installed PWA can sit in the background for days). The prerendered page has no "today"
// (getServerSnapshot is null), and hydration starts from that, so the HTML and the first client render agree.
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { localDay } from '@/lib/churchYear';

function subscribe(onChange: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const arm = () => {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
    timer = setTimeout(() => {
      onChange();
      arm();
    }, midnight.getTime() - now.getTime());
  };
  arm();
  const sub = AppState.addEventListener('change', (state) => {
    if (state === 'active') onChange();
  });
  return () => {
    clearTimeout(timer);
    sub.remove();
  };
}

const getSnapshot = () => localDay(new Date());
const getServerSnapshot = () => null;

export function useToday(): string | null {
  return useSyncExternalStore<string | null>(subscribe, getSnapshot, getServerSnapshot);
}
