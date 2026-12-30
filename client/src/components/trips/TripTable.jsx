import { useTranslation } from 'react-i18next';
import { useLocalizedName } from '../../hooks/useLocalizedName.js';
import { formatDateTime, formatDuration } from '../../lib/formatters.js';
import PriceTag from '../PriceTag.jsx';

const COLUMNS = ['date', 'bike', 'from', 'to', 'duration', 'cost'];

export default function TripTable({ trips }) {
  const { t } = useTranslation();
  const getName = useLocalizedName();

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full text-left">
        <thead className="bg-slate-100 text-sm dark:bg-slate-800">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-semibold last:text-right">
                {t(`trips.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {trips.map((trip) => (
            <tr key={trip.id}>
              <td className="px-4 py-3 whitespace-nowrap">{formatDateTime(trip.startedAt)}</td>
              <td className="px-4 py-3">
                {trip.bike.code}
                <span className="block text-sm text-slate-600 dark:text-slate-300">
                  {t(`bike.${trip.bike.type}`)}
                </span>
              </td>
              <td className="px-4 py-3">{getName(trip.startStation)}</td>
              <td className="px-4 py-3">{getName(trip.endStation)}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {formatDuration(trip.durationMinutes, t)}
              </td>
              <td className="px-4 py-3 text-right">
                <PriceTag amount={trip.cost} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
