import { useId } from 'react';

/*
 * A labelled form control with an optional error text.
 * `as` is 'input', 'select' or 'textarea'; other props go to the control.
 */
export default function FormField({ label, error, as: Control = 'input', ...controlProps }) {
  const id = useId();
  const errorId = `${id}-error`;
  const borderColor = error
    ? 'border-red-600 dark:border-red-400'
    : 'border-slate-300 dark:border-slate-600';

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Control
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-full rounded-lg border bg-white px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:bg-slate-800 ${borderColor}`}
        {...controlProps}
      />
      {error && (
        <p id={errorId} className="text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
