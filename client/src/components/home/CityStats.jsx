import { useTranslation } from 'react-i18next';
import { getStations } from '../../api/stations.js';
import { useApi } from '../../hooks/useApi.js';
import ErrorMessage from '../ErrorMessage.jsx';
import Spinner from '../Spinner.jsx';

function StatCard({ value, label }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="text-4xl font-bold text-emerald-700 dark:text-emerald-400">{value}</p>
      <p className="mt-1 text-slate-600 dark:text-slate-300">{label}</p>
    </div>
  );
}

function countBikes(stations, type) {
  return stations.reduce((sum, station) => sum + station.availableBikes[type], 0);
}

export default function CityStats() {
  const { t } = useTranslation();
  const { data: stations, error, isLoading } = useApi(getStations);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard value={stations.length} label={t('home.stations')} />
      <StatCard value={countBikes(stations, 'classic')} label={t('home.classicBikes')} />
      <StatCard value={countBikes(stations, 'electric')} label={t('home.electricBikes')} />
    </div>
  );
}
