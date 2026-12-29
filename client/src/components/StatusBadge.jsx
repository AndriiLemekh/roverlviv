import { useTranslation } from 'react-i18next';

const COLORS = {
  green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  blue: 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200',
  red: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  gray: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
};

// Statuses of bikes, reservations, trips and malfunction reports.
const STATUS_COLORS = {
  available: 'green',
  reserved: 'amber',
  in_use: 'blue',
  maintenance: 'red',
  active: 'green',
  converted: 'blue',
  cancelled: 'gray',
  expired: 'gray',
  completed: 'gray',
  new: 'blue',
  in_progress: 'amber',
  resolved: 'green',
  rejected: 'red',
};

export default function StatusBadge({ status }) {
  const { t } = useTranslation();
  const color = COLORS[STATUS_COLORS[status]];

  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-sm font-medium ${color}`}>
      {t(`status.${status}`)}
    </span>
  );
}
