import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { createReservation } from '../api/reservations.js';
import { getStation } from '../api/stations.js';
import { startTrip } from '../api/trips.js';
import BikeCard from '../components/BikeCard.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import StationMap from '../components/StationMap.jsx';
import StationStats from '../components/StationStats.jsx';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../hooks/useAuth.js';
import { useLocalizedName } from '../hooks/useLocalizedName.js';

function StationDetails({ station, onRentFailed }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { run, error, isPending } = useAction();

  async function rent(request, bike) {
    if (!user) {
      navigate('/login', { state: { from: `/stations/${station.id}` } });
      return;
    }

    const result = await run(() => request(bike.id));
    if (result) {
      navigate('/account');
    } else {
      onRentFailed();
    }
  }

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
        {error && (
          <div className="mb-4">
            <ErrorMessage error={error} />
          </div>
        )}
        {station.bikes.length === 0 ? (
          <EmptyState title={t('station.noBikes')} description={t('station.noBikesText')} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {station.bikes.map((bike) => (
              <li key={bike.id}>
                <BikeCard bike={bike}>
                  {bike.status === 'available' && (
                    <>
                      <Button disabled={isPending} onClick={() => rent(createReservation, bike)}>
                        {t('rental.reserve')}
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={isPending}
                        onClick={() => rent(startTrip, bike)}
                      >
                        {t('rental.startTrip')}
                      </Button>
                    </>
                  )}
                </BikeCard>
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
  const { data: station, error, isLoading, reload } = useApi(loadStation);

  return (
    <>
      <PageHeader title={station ? getName(station) : t('pages.station')} />
      {isLoading && <Spinner />}
      {error && <ErrorMessage error={error} />}
      {station && <StationDetails station={station} onRentFailed={reload} />}
      <Button to="/map" variant="secondary" className="mt-6">
        {t('station.backToMap')}
      </Button>
    </>
  );
}
