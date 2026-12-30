import { useEffect } from 'react';
import { divIcon } from 'leaflet';
import { useTranslation } from 'react-i18next';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
  ZoomControl,
} from 'react-leaflet';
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

const POINT_ICON = divIcon({
  className: '',
  iconSize: [24, 24],
  html: '<span class="block size-6 rounded-full border-4 border-white bg-blue-600 shadow-md ring-2 ring-blue-600"></span>',
});

// The point of a nearest station search. A click on the map moves it.
function SearchPoint({ point, stations, onChange }) {
  const { t } = useTranslation();
  const map = useMap();

  useMapEvents({
    click: (event) => {
      const { lat, lng } = event.latlng.wrap();
      onChange({ lat, lng });
    },
  });

  useEffect(() => {
    const positions = [point, ...stations].map(({ lat, lng }) => [lat, lng]);
    map.fitBounds(positions, { padding: [40, 40], maxZoom: 16 });
  }, [map, point, stations]);

  const title = t('map.point');
  return <Marker key={title} position={point} icon={POINT_ICON} title={title} />;
}

// With `point`, the map shows it and calls `onPointChange` after a click.
export default function StationMap({
  stations,
  bikeType = 'all',
  center = LVIV_CENTER,
  zoom = 12,
  hasPopups = true,
  point = null,
  onPointChange,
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

      {point && <SearchPoint point={point} stations={stations} onChange={onPointChange} />}
    </MapContainer>
  );
}
