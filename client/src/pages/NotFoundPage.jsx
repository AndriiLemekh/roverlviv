import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <h1 className="text-6xl font-bold">404</h1>
      <Link
        to="/"
        className="rounded-lg px-3 py-2 text-emerald-600 underline focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-emerald-400"
      >
        RoverLviv
      </Link>
    </main>
  );
}
