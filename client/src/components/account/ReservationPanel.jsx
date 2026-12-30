import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { cancelReservation } from '../../api/reservations.js';
import { startTrip } from '../../api/trips.js';
import { useLocalizedName } from '../../hooks/useLocalizedName.js';
import { useSecondsTimer } from '../../hooks/useSecondsTimer.js';
import { formatClock } from '../../lib/formatters.js';
import BikeCard from '../BikeCard.jsx';
import Button from '../Button.jsx';

export default function ReservationPanel({ reservation, isPending, onAction, onExpired }) {
  const { t } = useTranslation();
  const getName = useLocalizedName();
  const secondsPassed = useSecondsTimer();
  const secondsLeft = Math.max(0, reservation.secondsLeft - secondsPassed);
  const isExpired = secondsLeft === 0;

  // One more second, so that the server also sees the reservation as expired.
  useEffect(() => {
    if (!isExpired) return;
    const timeoutId = setTimeout(onExpired, 1000);
    return () => clearTimeout(timeoutId);
  }, [isExpired, onExpired]);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-emerald-50 p-6 text-center dark:bg-emerald-950">
        <p>{t('rental.reservedFor')}</p>
        <p className="text-5xl font-bold tabular-nums" role="timer">
          {formatClock(secondsLeft)}
        </p>
        <p className="mt-2">
          {t('rental.takeAt', {
            station: getName(reservation.station),
            address: reservation.station.address,
          })}
        </p>
      </div>

      <BikeCard bike={{ ...reservation.bike, status: 'reserved' }}>
        <Button
          disabled={isPending || isExpired}
          onClick={() => onAction(() => startTrip(reservation.bike.id))}
        >
          {t('rental.startTrip')}
        </Button>
        <Button
          variant="secondary"
          disabled={isPending || isExpired}
          onClick={() => onAction(() => cancelReservation(reservation.id))}
        >
          {t('rental.cancelReservation')}
        </Button>
      </BikeCard>
    </div>
  );
}
