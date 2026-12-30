import { useTranslation } from 'react-i18next';
import { useLocalizedName } from '../../hooks/useLocalizedName.js';
import { useSecondsTimer } from '../../hooks/useSecondsTimer.js';
import { formatClock } from '../../lib/formatters.js';
import BikeCard from '../BikeCard.jsx';
import Button from '../Button.jsx';
import PriceTag from '../PriceTag.jsx';
import EndTripForm from './EndTripForm.jsx';

function TripTimer({ elapsedSeconds }) {
  const secondsPassed = useSecondsTimer();

  return (
    <p className="text-5xl font-bold tabular-nums" role="timer">
      {formatClock(elapsedSeconds + secondsPassed)}
    </p>
  );
}

export default function TripPanel({ trip, onEnded }) {
  const { t } = useTranslation();
  const getName = useLocalizedName();

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 rounded-xl bg-emerald-50 p-6 text-center sm:grid-cols-2 dark:bg-emerald-950">
        <div>
          <p>{t('rental.tripTime')}</p>
          {/* A new key restarts the timer from the time received from the server. */}
          <TripTimer key={trip.elapsedSeconds} elapsedSeconds={trip.elapsedSeconds} />
        </div>
        <div>
          <p>{t('rental.currentCost')}</p>
          <PriceTag amount={trip.currentCost} className="text-4xl leading-tight" />
        </div>
        <p className="sm:col-span-2">
          {t('rental.startedAt', { station: getName(trip.startStation) })}
        </p>
      </div>

      <BikeCard bike={{ ...trip.bike, status: 'in_use' }}>
        <Button variant="secondary" to={`/report?bike=${trip.bike.code}`}>
          {t('rental.reportProblem')}
        </Button>
      </BikeCard>
      <EndTripForm tripId={trip.id} onEnded={onEnded} />
    </div>
  );
}
