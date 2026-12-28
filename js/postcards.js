
import {
    JOURNEY_CONFIG
} from './journeyConfig.js';

export function addAllPostcards(map, destinations, urls) {
    const aspectRatio =
        window.innerWidth / window.innerHeight;

    const width = JOURNEY_CONFIG.postcardWidth;

    for (const destination of destinations) {
        const imageUrl = urls.get(destination.id);

        if (!imageUrl) {
            console.warn(
                `Keine Postkarte für ${destination.name}`
            );
            continue;
        }

        const [longitude, latitude] = destination.coords;

        const latitudeCorrection =
            Math.cos(latitude * Math.PI / 180);

        const height =
            (width / aspectRatio) * latitudeCorrection;

        const west = longitude - width / 2;
        const east = longitude + width / 2;
        const north = latitude + height / 2;
        const south = latitude - height / 2;

        const sourceId = `postcard-${destination.id}`;
        const layerId = `postcard-layer-${destination.id}`;

        map.addSource(sourceId, {
            type: 'image',
            url: imageUrl,
            coordinates: [
                [west, north],
                [east, north],
                [east, south],
                [west, south]
            ]
        });

        map.addLayer({
            id: layerId,
            type: 'raster',
            source: sourceId,
            paint: {
                'raster-opacity': 1,
                'raster-fade-duration': 0
            }
        });
    }

    console.log(`${destinations.length} Postkarten eingebunden.`);
}
