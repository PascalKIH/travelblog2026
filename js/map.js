import { mapStyle } from './mapStyle.js';
import { createThemedMapStyle } from './theme.js';
export function initMap(containerId) {
  mapboxgl.accessToken = 'pk.eyJ1IjoicGFza2wyOCIsImEiOiJjbXdsdHhlcDExMG9tMnhzODdjNWViaXJ5In0.4mTXYPVAtPGsEv-E-BJZ2A';

  const map = new mapboxgl.Map({
      container: containerId,
      projection: 'globe',
      style: createThemedMapStyle(mapStyle),
      center: [8.6821, 50.1109],
      zoom: 4,
      pitch: 0,
      bearing: 0
  });

  return map;
}