import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getStations } from '../api/stations.js';
import BikeTypeFilter from '../components/BikeTypeFilter.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import StationCard from '../components/StationCard.jsx';
import StationMap from '../components/StationMap.jsx';
import { useApi } from '../hooks/useApi.js';
import { countAvailable } from '../lib/stations.js';

function filterStations(stations, bikeType) {
  if (bikeType === 'all') return stations;
  return stations.filter((station) => countAvailable(station, bikeType) > 0);
}

function StationsView({ stations }) {
  const { t } = useTranslation();
  const [bikeType, setBikeType] = useState('all');
  const visibleStations = filterStations(stations, bikeType);

  return (
    <div className="flex flex-col gap-4">
      <BikeTypeFilter value={bikeType} onChange={setBikeType} />

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <StationMap
          stations={visibleStations}
          bikeType={bikeType}
          className="h-[50vh] lg:h-[70vh]"
        />

        {visibleStations.length === 0 ? (
          <EmptyState title={t('map.noStations')} description={t('map.noStationsText')} />
        ) : (
          <ul className="grid content-start gap-3 sm:grid-cols-2 lg:max-h-[70vh] lg:grid-cols-1 lg:overflow-y-auto lg:pr-2">
            {visibleStations.map((station) => (
              <li key={station.id}>
                <StationCard station={station} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function MapPage() {
  const { t } = useTranslation();
  const { data: stations, error, isLoading } = useApi(getStations);

  return (
    <>
      <PageHeader title={t('pages.map')} />
      {isLoading && <Spinner />}
      {error && <ErrorMessage error={error} />}
      {stations && <StationsView stations={stations} />}
    </>
  );
}
