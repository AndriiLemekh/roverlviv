import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getStations } from '../../api/stations.js';
import { endTrip } from '../../api/trips.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { useLocalizedName } from '../../hooks/useLocalizedName.js';
import Button from '../Button.jsx';
import ErrorMessage from '../ErrorMessage.jsx';

export default function EndTripForm({ tripId, onEnded }) {
  const { t } = useTranslation();
  const getName = useLocalizedName();
  const selectId = useId();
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
      <div className="flex flex-col gap-1">
        <label htmlFor={selectId} className="font-medium">
          {t('rental.endStation')}
        </label>
        <select
          id={selectId}
          value={stationId}
          onChange={(event) => setStationId(event.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-600 dark:bg-slate-800"
        >
          <option value="">{t('rental.chooseStation')}</option>
          {stations?.map((station) => (
            <option key={station.id} value={station.id} disabled={station.freeDocks <= 0}>
              {t('rental.stationOption', { name: getName(station), docks: station.freeDocks })}
            </option>
          ))}
        </select>
      </div>

      {(error ?? stationsError) && <ErrorMessage error={error ?? stationsError} />}
      <Button type="submit" disabled={isPending || !stationId}>
        {t('rental.endTrip')}
      </Button>
    </form>
  );
}
