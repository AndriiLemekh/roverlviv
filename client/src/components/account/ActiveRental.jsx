import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getMyActive } from '../../api/me.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import Button from '../Button.jsx';
import CostBreakdown from '../CostBreakdown.jsx';
import EmptyState from '../EmptyState.jsx';
import ErrorMessage from '../ErrorMessage.jsx';
import Modal from '../Modal.jsx';
import Spinner from '../Spinner.jsx';
import ReservationPanel from './ReservationPanel.jsx';
import TripPanel from './TripPanel.jsx';

const COST_UPDATE_MS = 30 * 1000;

export default function ActiveRental() {
  const { t } = useTranslation();
  const { data: active, error, isLoading, reload } = useApi(getMyActive);
  const { run, error: actionError, isPending } = useAction();
  const [finishedTrip, setFinishedTrip] = useState(null);

  const hasTrip = Boolean(active?.trip);

  // The server calculates the cost, so it is requested again during a trip.
  useEffect(() => {
    if (!hasTrip) return;
    const intervalId = setInterval(reload, COST_UPDATE_MS);
    return () => clearInterval(intervalId);
  }, [hasTrip, reload]);

  async function handleReservationAction(request) {
    await run(request);
    reload();
  }

  function handleTripEnded(trip) {
    setFinishedTrip(trip);
    reload();
  }

  return (
    <div className="flex flex-col gap-4">
      {isLoading && <Spinner />}
      {error && <ErrorMessage error={error} />}
      {actionError && <ErrorMessage error={actionError} />}

      {active?.trip && <TripPanel trip={active.trip} onEnded={handleTripEnded} />}
      {active?.reservation && (
        // A new key restarts the countdown from the time received from the server.
        <ReservationPanel
          key={active.reservation.secondsLeft}
          reservation={active.reservation}
          isPending={isPending}
          onAction={handleReservationAction}
          onExpired={reload}
        />
      )}
      {active && !active.trip && !active.reservation && (
        <EmptyState title={t('account.nothingActive')} description={t('account.nothingActiveText')}>
          <Button to="/map">{t('account.openMap')}</Button>
        </EmptyState>
      )}

      <Modal
        isOpen={finishedTrip !== null}
        onClose={() => setFinishedTrip(null)}
        title={t('rental.tripFinished')}
      >
        {finishedTrip && <CostBreakdown cost={finishedTrip.cost} />}
      </Modal>
    </div>
  );
}
