import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { getTrips } from '../api/trips.js';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Pagination from '../components/Pagination.jsx';
import Spinner from '../components/Spinner.jsx';
import TripCard from '../components/trips/TripCard.jsx';
import TripTable from '../components/trips/TripTable.jsx';
import { useApi } from '../hooks/useApi.js';

export default function TripsPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  const loadTrips = useCallback(() => getTrips(page), [page]);
  const { data, error, isLoading } = useApi(loadTrips);

  return (
    <>
      <PageHeader title={t('pages.trips')} />

      {isLoading && <Spinner />}
      {error && <ErrorMessage error={error} />}
      {data?.total === 0 && (
        <EmptyState title={t('trips.empty')} description={t('trips.emptyText')}>
          <Button to="/map">{t('account.openMap')}</Button>
        </EmptyState>
      )}
      {data?.total > 0 && (
        <div className="flex flex-col gap-6">
          <p className="text-slate-600 dark:text-slate-300">
            {t('trips.total', { total: data.total })}
          </p>

          <div className="hidden md:block">
            <TripTable trips={data.items} />
          </div>
          <ul className="flex flex-col gap-3 md:hidden">
            {data.items.map((trip) => (
              <li key={trip.id}>
                <TripCard trip={trip} />
              </li>
            ))}
          </ul>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(newPage) => setSearchParams({ page: newPage })}
          />
        </div>
      )}
    </>
  );
}
