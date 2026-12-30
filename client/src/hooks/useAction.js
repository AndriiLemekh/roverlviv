import { useState } from 'react';

// Runs a request started by a button and keeps its state. `run` returns { data }, or null on error.
export function useAction() {
  const [error, setError] = useState(null);
  const [isPending, setIsPending] = useState(false);

  async function run(request) {
    setError(null);
    setIsPending(true);
    try {
      return { data: await request() };
    } catch (requestError) {
      setError(requestError);
      return null;
    } finally {
      setIsPending(false);
    }
  }

  return { run, error, isPending };
}
