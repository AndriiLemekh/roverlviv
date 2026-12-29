import { countAvailable } from '../../lib/stations.js';
import StationCard from '../StationCard.jsx';

// Three stations with the most available bikes.
function getTopStations(stations) {
  return [...stations]
    .sort((a, b) => countAvailable(b, 'all') - countAvailable(a, 'all'))
    .slice(0, 3);
}

export default function TopStations({ stations }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {getTopStations(stations).map((station) => (
        <li key={station.id}>
          <StationCard station={station} />
        </li>
      ))}
    </ul>
  );
}
