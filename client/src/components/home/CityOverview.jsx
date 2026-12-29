import { useTranslation } from 'react-i18next';
import { getStations } from '../../api/stations.js';
import { useApi } from '../../hooks/useApi.js';
import ErrorMessage from '../ErrorMessage.jsx';
import Spinner from '../Spinner.jsx';
import CityStats from './CityStats.jsx';
import TopStations from './TopStations.jsx';

// Loads the stations once for both blocks of the home page.
export default function CityOverview() {
  const { t } = useTranslation();
  const { data: stations, error, isLoading } = useApi(getStations);

  return (
    <>
      <section>
        <h2 className="mb-4 text-2xl font-bold">{t('home.statsTitle')}</h2>
        {isLoading && <Spinner />}
        {error && <ErrorMessage error={error} />}
        {stations && <CityStats stations={stations} />}
      </section>

      {stations && (
        <section>
          <h2 className="mb-4 text-2xl font-bold">{t('home.topStations')}</h2>
          <TopStations stations={stations} />
        </section>
      )}
    </>
  );
}
