import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getNearestStations, getStations } from '../api/stations.js';
import BikeTypeFilter from '../components/BikeTypeFilter.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import StationCard from '../components/StationCard.jsx';
import StationMap from '../components/StationMap.jsx';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { getCurrentPosition } from '../lib/geolocation.js';
import { countAvailable } from '../lib/stations.js';

// The search starts here when the location of the user is unknown.
const CITY_CENTER = { lat: 49.8419, lng: 24.0315 };

function filterStations(stations, bikeType) {
  if (bikeType === 'all') return stations;
  return stations.filter((station) => countAvailable(station, bikeType) > 0);
}

function StationList({ stations }) {
  const { t } = useTranslation();

  if (stations.length === 0) {
    return <EmptyState title={t('map.noStations')} description={t('map.noStationsText')} />;
  }

  return (
    <ul className="grid content-start gap-3 sm:grid-cols-2 lg:max-h-[70vh] lg:grid-cols-1 lg:overflow-y-auto lg:pr-2">
      {stations.map((station) => (
        <li key={station.id}>
          <StationCard station={station} />
        </li>
      ))}
    </ul>
  );
}

export default function MapPage() {
  const { t } = useTranslation();
  const [bikeType, setBikeType] = useState('all');
  // The point to search from; null shows all stations.
  const [point, setPoint] = useState(null);
  const { run, error: locationError, isPending: isLocating } = useAction();

  // All stations are filtered in the browser; the nearest ones are chosen by the server.
  const nearestType = point ? bikeType : 'all';
  const loadStations = useCallback(
    () => (point ? getNearestStations(point, nearestType) : getStations()),
    [point, nearestType],
  );
  const { data: stations, error, isLoading } = useApi(loadStations);

  const visibleStations = stations && (point ? stations : filterStations(stations, bikeType));

  async function findNearest() {
    const position = await run(getCurrentPosition);
    setPoint(position ? position.data : CITY_CENTER);
  }

  return (
    <>
      <PageHeader title={t('pages.map')} />

      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BikeTypeFilter value={bikeType} onChange={setBikeType} />
          {point ? (
            <Button variant="secondary" onClick={() => setPoint(null)}>
              {t('map.showAll')}
            </Button>
          ) : (
            <Button disabled={isLocating} onClick={findNearest}>
              {isLocating ? t('map.locating') : t('map.findNearest')}
            </Button>
          )}
        </div>

        {point === CITY_CENTER && locationError && <ErrorMessage error={locationError} />}
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {point ? t('map.pointHint') : t('map.privacy')}
        </p>

        {isLoading && <Spinner />}
        {error && <ErrorMessage error={error} />}
        {visibleStations && (
          <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
            <StationMap
              key={point ? 'nearest' : 'all'} // a new map returns to the view of the whole city
              stations={visibleStations}
              bikeType={bikeType}
              point={point}
              onPointChange={setPoint}
              className="h-[50vh] lg:h-[70vh]"
            />
            <StationList stations={visibleStations} />
          </div>
        )}
      </div>
    </>
  );
}
