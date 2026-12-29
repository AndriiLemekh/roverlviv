import { useEffect, useState } from 'react';

// Loads data when the component appears. `request` must be a stable function (e.g. getStations).
export function useApi(request) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });

  useEffect(() => {
    let isCancelled = false;

    function finish(newState) {
      if (!isCancelled) setState({ data: null, error: null, isLoading: false, ...newState });
    }

    request()
      .then((data) => finish({ data }))
      .catch((error) => finish({ error }));

    return () => {
      isCancelled = true;
    };
  }, [request]);

  return state;
}
