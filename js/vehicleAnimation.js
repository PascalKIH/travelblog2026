import { getThemeColors } from './theme.js';
import {
    JOURNEY_CONFIG as CONFIG,
    DESTINATIONS
} from './journeyConfig.js';

const clamp = value => Math.max(0, Math.min(1, value));

const smoothstep = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
};

const phase = (value, start, end) =>
    smoothstep((value - start) / (end - start));

const emptyLine = () => ({
    type: 'Feature',
    geometry: {
        type: 'LineString',
        coordinates: []
    },
    properties: {}
});

function distance(a, b) {
    const rad = Math.PI / 180;
    const dLat = (b[1] - a[1]) * rad;
    const dLng = (b[0] - a[0]) * rad;

    const x =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(a[1] * rad) *
        Math.cos(b[1] * rad) *
        Math.sin(dLng / 2) ** 2;

    return 6371 * 2 * Math.atan2(
        Math.sqrt(x),
        Math.sqrt(Math.max(0, 1 - x))
    );
}

function bearing(a, b) {
    const rad = Math.PI / 180;
    const lat1 = a[1] * rad;
    const lat2 = b[1] * rad;
    const dLng = (b[0] - a[0]) * rad;

    const y = Math.sin(dLng) * Math.cos(lat2);
    const x =
        Math.cos(lat1) * Math.sin(lat2) -
        Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

    return Math.atan2(y, x) / rad;
}

function makePath(coords) {
    const points = coords.filter(point =>
        Array.isArray(point) &&
        point.length >= 2 &&
        Number.isFinite(point[0]) &&
        Number.isFinite(point[1])
    );

    if (points.length < 2) {
        throw new Error('Route benötigt mindestens zwei Punkte.');
    }

    const cumulative = [0];

    for (let i = 1; i < points.length; i++) {
        cumulative.push(
            cumulative[i - 1] +
            distance(points[i - 1], points[i])
        );
    }

    const total = cumulative[cumulative.length - 1];

    function sample(progress) {
        const target = clamp(progress) * total;

        let i = 1;

        while (
            i < cumulative.length - 1 &&
            cumulative[i] < target
        ) {
            i++;
        }

        const start = points[i - 1];
        const end = points[i];

        const segmentLength =
            cumulative[i] - cumulative[i - 1];

        const t = segmentLength > 0
            ? (target - cumulative[i - 1]) / segmentLength
            : 0;

        const position = [
            start[0] + (end[0] - start[0]) * t,
            start[1] + (end[1] - start[1]) * t
        ];

        const direction = bearing(start, end);

        return {
            position,
            direction,
            line: [
                ...points.slice(0, i),
                position
            ]
        };
    }

    return { sample };
}

// Flug entlang einer Großkreisroute.
// Bei einem möglichen Datumsgrenzen-Übergang
// wird die kürzere Richtung verwendet.
function createFlightPath(from, to) {
    const rad = Math.PI / 180;

    function toVector(coord) {
        const lng = coord[0] * rad;
        const lat = coord[1] * rad;

        return [
            Math.cos(lat) * Math.cos(lng),
            Math.cos(lat) * Math.sin(lng),
            Math.sin(lat)
        ];
    }

    const a = toVector(from);
    const b = toVector(to);

    const dot = Math.max(-1, Math.min(
        1,
        a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
    ));

    const angle = Math.acos(dot);
    const points = [];

    for (let i = 0; i <= 300; i++) {
        const t = i / 300;

        const wa = angle < 0.000001
            ? 1 - t
            : Math.sin((1 - t) * angle) / Math.sin(angle);

        const wb = angle < 0.000001
            ? t
            : Math.sin(t * angle) / Math.sin(angle);

        const x = wa * a[0] + wb * b[0];
        const y = wa * a[1] + wb * b[1];
        const z = wa * a[2] + wb * b[2];

        let lng = Math.atan2(y, x) / rad;
        const lat = Math.atan2(
            z,
            Math.sqrt(x * x + y * y)
        ) / rad;

        if (points.length) {
            const previous = points[points.length - 1][0];

            while (lng - previous > 180) lng -= 360;
            while (lng - previous < -180) lng += 360;
        }

        points.push([lng, lat]);
    }

    return makePath(points);
}

async function createRoadPath(from, to) {
    const coordinates = `${from.join(',')};${to.join(',')}`;

    const url =
        `https://api.mapbox.com/directions/v5/mapbox/driving/` +
        `${coordinates}?geometries=geojson&overview=full` +
        `&access_token=${encodeURIComponent(mapboxgl.accessToken)}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Directions HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!data.routes?.[0]?.geometry?.coordinates) {
        throw new Error(
            `Keine Straßenroute gefunden: ${data.code ?? 'unbekannt'}`
        );
    }

    return makePath(
        data.routes[0].geometry.coordinates
    );
}

function createMarker(type) {
    const element = document.createElement('div');

    element.className = `journey-vehicle journey-${type}`;

    if (type === 'plane') {
        element.innerHTML = `
            <svg viewBox="0 0 24 24"
                 width="36" height="36"
                 fill="#8b261d"
                 stroke="#f5ebd6"
                 stroke-width="1">
                <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
            </svg>
        `;
    } else {
        element.innerHTML = `
            <svg viewBox="0 0 24 24"
                 width="34" height="34"
                 fill="#8b261d"
                 stroke="#f5ebd6"
                 stroke-width="1.5"
                 stroke-linejoin="round">
                <path d="M2 15v-2.5c0-.8.6-1.5 1.4-1.6l2.6-.4 2.5-3.8c.5-.7 1.3-1.2 2.2-1.2h4.6c.9 0 1.7.5 2.2 1.2l2 3.3 1.5.5c.6.2 1 .8 1 1.4V15c0 .6-.4 1-1 1h-1.5a2.5 2.5 0 0 1-5 0h-5a2.5 2.5 0 0 1-5 0H3c-.6 0-1-.4-1-1z"/>
                <path d="M8.5 10.5l1.8-2.8h4.4l1.5 2.8z"
                      fill="#f5ebd6" stroke="none"/>
                <circle cx="7" cy="16" r="2.2"/>
                <circle cx="17" cy="16" r="2.2"/>
            </svg>
        `;
    }

    const marker = new mapboxgl.Marker({
        element,
        offset: [0, 0],
        anchor: 'center',
        rotationAlignment: 'map'
    })
        .setLngLat([0, 0]);

    return { marker, element };
}

function updateLine(map, sourceId, coordinates) {
    const source = map.getSource(sourceId);

    if (!source) return;

    source.setData({
        type: 'Feature',
        geometry: {
            type: 'LineString',
            coordinates
        },
        properties: {}
    });
}

export async function initVehicleAnimation(map) {
    const flightPath = createFlightPath(
        CONFIG.startCenter,
        DESTINATIONS[0].coords
    );

    const roadPaths = new Map();

    // Straßenrouten unabhängig voneinander laden.
    // So verhindert eine fehlgeschlagene Route nicht
    // den Start der übrigen Animationen.
    await Promise.all(
        DESTINATIONS.slice(1).map(async (destination, i) => {
            const from = DESTINATIONS[i];

            try {
                const path = await createRoadPath(
                    from.coords,
                    destination.coords
                );

                roadPaths.set(i + 1, path);
            } catch (error) {
                console.warn(
                    `Straßenroute ${from.name} → ${destination.name} nicht verfügbar.`,
                    error
                );

                // Fallback: direkte Verbindung
                roadPaths.set(
                    i + 1,
                    makePath([from.coords, destination.coords])
                );
            }
        })
    );
    const colors = getThemeColors();
    for (const [id, color] of [
        ['flight', colors.flightRoute],
        ['road', colors.roadRoute]
    ]) {
        const sourceId = `journey-${id}-route`;

        map.addSource(sourceId, {
            type: 'geojson',
            data: emptyLine()
        });

        map.addLayer({
            id: `journey-${id}-line`,
            type: 'line',
            source: sourceId,
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': color,
                'line-width': id === 'flight' ? 2.5 : 3.5,
                'line-dasharray': [2, 2]
            }
        });
    }

    const plane = createMarker('plane');
    const car = createMarker('car');

    plane.marker.addTo(map);
    car.marker.addTo(map);

    function hideVehicles() {
        plane.element.style.display = 'none';
        car.element.style.display = 'none';
    }

    function update(index, progress) {
        hideVehicles();

        if (index < 0) {
            updateLine(map, 'journey-flight-route', []);
            updateLine(map, 'journey-road-route', []);
            return;
        }

        // Flug Deutschland -> Sydney
        if (index === 0) {
            const t = phase(
                progress,
                0,
                CONFIG.initialArrivalProgress
            );

            const state = flightPath.sample(t);

            updateLine(
                map,
                'journey-flight-route',
                state.line
            );

            updateLine(map, 'journey-road-route', []);

            if (progress < CONFIG.initialArrivalProgress) {
                plane.element.style.display = '';

                plane.marker
                    .setLngLat(state.position)
                    .setRotation(state.direction);
            }

            return state.position;
        }

        // Straßenfahrt zum nächsten Reiseziel
        const path = roadPaths.get(index);

        if (!path) return;

        const t = phase(progress, 0.20, 0.55);
        const state = path.sample(t);

        updateLine(map, 'journey-flight-route', []);

        updateLine(
            map,
            'journey-road-route',
            state.line
        );

        if (progress >= 0.20 && progress < 0.55) {
            car.element.style.display = '';

            car.marker
                .setLngLat(state.position)
                // Seitliches Auto-Icon bleibt horizontal.
                .setRotation(0);
        }
    }

    hideVehicles();

    return { update };
}
