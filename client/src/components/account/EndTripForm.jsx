import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getStations } from '../../api/stations.js';
import { endTrip } from '../../api/trips.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { useLocalizedName } from '../../hooks/useLocalizedName.js';
import Button from '../Button.jsx';
import ErrorMessage from '../ErrorMessage.jsx';
import FormField from '../FormField.jsx';

export default function EndTripForm({ tripId, onEnded }) {
  const { t } = useTranslation();
  const getName = useLocalizedName();
  const [stationId, setStationId] = useState('');
  const { data: stations, error: stationsError, reload: reloadStations } = useApi(getStations);
  const { run, error, isPending } = useAction();

  async function handleSubmit(event) {
    event.preventDefault();

    const result = await run(() => endTrip(tripId, Number(stationId)));
    if (result) {
      onEnded(result.data);
    } else {
      reloadStations();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <FormField
        as="select"
        label={t('rental.endStation')}
        value={stationId}
        onChange={(event) => setStationId(event.target.value)}
      >
        <option value="">{t('rental.chooseStation')}</option>
        {stations?.map((station) => (
          <option key={station.id} value={station.id} disabled={station.freeDocks <= 0}>
            {t('rental.stationOption', { name: getName(station), docks: station.freeDocks })}
          </option>
        ))}
      </FormField>

      {(error ?? stationsError) && <ErrorMessage error={error ?? stationsError} />}
      <Button type="submit" disabled={isPending || !stationId}>
        {t('rental.endTrip')}
      </Button>
    </form>
  );
}
