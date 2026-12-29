import { divIcon } from 'leaflet';
import { useTranslation } from 'react-i18next';
import { MapContainer, Marker, Popup, TileLayer, ZoomControl } from 'react-leaflet';
import { useLocalizedName } from '../hooks/useLocalizedName.js';
import { countAvailable } from '../lib/stations.js';
import Button from './Button.jsx';
import StationStats from './StationStats.jsx';

const LVIV_CENTER = [49.822, 24.022];

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function getMarkerColor(count) {
  if (count === 0) return 'bg-slate-500 text-white';
  if (count < 3) return 'bg-amber-400 text-slate-950';
  return 'bg-emerald-700 text-white';
}

function createMarkerIcon(count) {
  return divIcon({
    className: '',
    iconSize: [32, 32],
    html: `<span class="flex size-8 items-center justify-center rounded-full border-2 border-white text-sm font-bold shadow-md ${getMarkerColor(count)}">${count}</span>`,
  });
}

export default function StationMap({
  stations,
  bikeType = 'all',
  center = LVIV_CENTER,
  zoom = 12,
  hasPopups = true,
  className = '',
}) {
  const { t, i18n } = useTranslation();
  const getName = useLocalizedName();

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      zoomControl={false}
      className={`isolate rounded-xl ${className}`}
    >
      <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
      <ZoomControl
        key={i18n.language}
        zoomInTitle={t('map.zoomIn')}
        zoomOutTitle={t('map.zoomOut')}
      />

      {stations.map((station) => {
        const count = countAvailable(station, bikeType);
        const title = t('station.markerTitle', { name: getName(station), count });

        return (
          // Leaflet sets the title only once, so a new title needs a new marker.
          <Marker
            key={`${station.id}-${title}`}
            position={[station.lat, station.lng]}
            icon={createMarkerIcon(count)}
            title={title}
          >
            {hasPopups && (
              <Popup minWidth={220}>
                <div className="flex flex-col gap-3">
                  <strong className="text-base">{getName(station)}</strong>
                  <StationStats station={station} />
                  <Button to={`/stations/${station.id}`}>{t('station.open')}</Button>
                </div>
              </Popup>
            )}
          </Marker>
        );
      })}
    </MapContainer>
  );
}
