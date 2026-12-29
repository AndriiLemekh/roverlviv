import { useTranslation } from 'react-i18next';
import { useLocalizedName } from '../hooks/useLocalizedName.js';
import Button from './Button.jsx';
import StationStats from './StationStats.jsx';

export default function StationCard({ station }) {
  const { t } = useTranslation();
  const getName = useLocalizedName();

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <h3 className="text-lg font-semibold">{getName(station)}</h3>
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
