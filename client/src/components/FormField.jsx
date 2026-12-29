import { useId } from 'react';

// A labelled text or number input; other props go to the <input>.
export default function FormField({ label, ...inputProps }) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-600 dark:bg-slate-800"
        {...inputProps}
      />
    </div>
  );
}
