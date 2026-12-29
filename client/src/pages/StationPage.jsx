import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { getStation } from '../api/stations.js';
import BikeCard from '../components/BikeCard.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import StationMap from '../components/StationMap.jsx';
import StationStats from '../components/StationStats.jsx';
import { useApi } from '../hooks/useApi.js';
import { useLocalizedName } from '../hooks/useLocalizedName.js';

function StationDetails({ station }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <p className="text-lg text-slate-600 dark:text-slate-300">{station.address}</p>
          <StationStats station={station} />
        </div>
        <StationMap
          stations={[station]}
          center={[station.lat, station.lng]}
          zoom={15}
          hasPopups={false}
          className="h-64"
        />
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">{t('station.bikes')}</h2>
        {station.bikes.length === 0 ? (
          <EmptyState title={t('station.noBikes')} description={t('station.noBikesText')} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {station.bikes.map((bike) => (
              <li key={bike.id}>
                <BikeCard bike={bike} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function StationPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const getName = useLocalizedName();
  const loadStation = useCallback(() => getStation(id), [id]);
  const { data: station, error, isLoading } = useApi(loadStation);

  return (
    <>
      <PageHeader title={station ? getName(station) : t('pages.station')} />
      {isLoading && <Spinner />}
      {error && <ErrorMessage error={error} />}
      {station && <StationDetails station={station} />}
      <Button to="/map" variant="secondary" className="mt-6">
        {t('station.backToMap')}
      </Button>
    </>
  );
}
