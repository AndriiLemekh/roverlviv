import { useTranslation } from 'react-i18next';
import { useLocalizedName } from '../hooks/useLocalizedName.js';
import { formatDistance } from '../lib/formatters.js';
import Button from './Button.jsx';
import StationStats from './StationStats.jsx';

// Stations from the nearest search also have `distanceKm`.
export default function StationCard({ station }) {
  const { t, i18n } = useTranslation();
  const getName = useLocalizedName();

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-lg font-semibold">{getName(station)}</h3>
          {station.distanceKm !== undefined && (
            <span className="font-semibold whitespace-nowrap text-emerald-700 dark:text-emerald-400">
              {formatDistance(station.distanceKm, t, i18n.language)}
            </span>
          )}
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">{station.address}</p>
      </div>
      <div className="mt-auto flex flex-col gap-3">
        <StationStats station={station} />
        <Button to={`/stations/${station.id}`} variant="secondary">
          {t('station.open')}
        </Button>
      </div>
    </article>
  );
}
