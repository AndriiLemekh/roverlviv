import { useTranslation } from 'react-i18next';
import { useLocalizedName } from '../../hooks/useLocalizedName.js';
import { formatDateTime, formatDuration } from '../../lib/formatters.js';
import PriceTag from '../PriceTag.jsx';

export default function TripCard({ trip }) {
  const { t } = useTranslation();
  const getName = useLocalizedName();

  return (
    <article className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-semibold">{formatDateTime(trip.startedAt)}</h2>
        <PriceTag amount={trip.cost} className="text-lg text-emerald-700 dark:text-emerald-400" />
      </div>
      <p>
        {getName(trip.startStation)} → {getName(trip.endStation)}
      </p>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {trip.bike.code} · {t(`bike.${trip.bike.type}`)} · {formatDuration(trip.durationMinutes, t)}
      </p>
    </article>
  );
}
