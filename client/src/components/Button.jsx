import { Link } from 'react-router';

const BASE =
  'inline-flex items-center justify-center rounded-lg px-4 py-2 font-medium transition-colors ' +
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ' +
  'disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900';

const VARIANTS = {
  primary:
    'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400',
  secondary:
    'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};

// Renders a link when `to` is given, otherwise a button.
export default function Button({ to, variant = 'primary', className = '', ...props }) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`;

  if (to) {
    return <Link to={to} className={classes} {...props} />;
  }

  return <button type="button" className={classes} {...props} />;
}
