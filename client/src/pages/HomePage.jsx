import { useEffect, useState } from 'react';
import { getHealth } from '../api/health.js';

// Temporary Stage 0 page: proves the client can reach the API. Replaced by the real home page in Stage 3.
export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 p-6 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <h1 className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">RoverLviv</h1>

      <section className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <h2 className="mb-3 text-lg font-semibold">API status</h2>

        {!health && !error && <p className="text-slate-500 dark:text-slate-400">Loading…</p>}

        {error && (
          <p role="alert" className="text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {health && (
          <dl className="flex flex-col gap-1">
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">status</dt>
              <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                {health.status}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">time</dt>
              <dd className="font-mono text-sm">{health.time}</dd>
            </div>
          </dl>
        )}
      </section>
    </main>
  );
}
