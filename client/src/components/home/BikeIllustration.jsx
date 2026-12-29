import { useTranslation } from 'react-i18next';

export default function BikeIllustration({ className }) {
  const { t } = useTranslation();

  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={t('home.illustration')}
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 186h300" strokeWidth="4" className="stroke-slate-300 dark:stroke-slate-700" />
      <g strokeWidth="7" className="stroke-slate-700 dark:stroke-slate-300">
        <circle cx="75" cy="135" r="47" />
        <circle cx="245" cy="135" r="47" />
      </g>
      <g strokeWidth="8" className="stroke-emerald-600 dark:stroke-emerald-400">
        <path d="M75 135l45-70h95l-60 70z" />
        <path d="M155 135l-42-87" />
        <path d="M245 135l-37-101" />
      </g>
      <g strokeWidth="8" className="stroke-slate-700 dark:stroke-slate-300">
        <path d="M95 46h36" />
        <path d="M184 30h24l12 12" />
      </g>
      <circle cx="155" cy="135" r="9" className="fill-slate-700 dark:fill-slate-300" />
    </svg>
  );
}
