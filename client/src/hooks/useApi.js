import { useCallback, useEffect, useState } from 'react';

/*
 * Loads data when the component appears and again after reload().
 * `request` must be a stable function (e.g. getStations). The old data stays visible during a reload.
 */
export function useApi(request) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });
  const [reloadCount, setReloadCount] = useState(0);
  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  useEffect(() => {
    let isCancelled = false;

    request()
      .then((data) => {
        if (!isCancelled) setState({ data, error: null, isLoading: false });
      })
      .catch((error) => {
        if (!isCancelled) setState((previous) => ({ ...previous, error, isLoading: false }));
      });

    return () => {
      isCancelled = true;
    };
  }, [request, reloadCount]);

  return { ...state, reload };
}
