import { getData } from '../lib/database.js';
import { supabase } from '../lib/supabase.js';

/*
 * Lazy expiration: called before reservations or bikes are read or changed, so no timer is needed
 * and it works even after the server has been asleep.
 */
export async function expireReservations() {
  const expired = getData(
    await supabase
      .from('reservations')
      .update({ status: 'expired' })
      .eq('status', 'active')
      .lt('expires_at', new Date().toISOString())
      .select('bike_id'),
  );

  if (expired.length === 0) return;

  const bikeIds = expired.map((reservation) => reservation.bike_id);
  getData(
    await supabase
      .from('bikes')
      .update({ status: 'available' })
      .in('id', bikeIds)
      .eq('status', 'reserved'),
  );
}
