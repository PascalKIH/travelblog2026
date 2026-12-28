
import {
    JOURNEY_CONFIG as CONFIG,
    DESTINATIONS
} from './journeyConfic.js';

// ==========================================
// HILFSFUNKTIONEN
// ==========================================

function clamp(value) {
    return Math.max(0, Math.min(1, value));
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function smoothstep(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
}

function phase(progress, start, end) {
    return smoothstep(
        (progress - start) /
        Math.max(0.00001, end - start)
    );
}

function interpolateCenter(from, to, t) {
    return [
        lerp(from[0], to[0], t),
        lerp(from[1], to[1], t)
    ];
}

// ==========================================
// DEUTSCHLAND -> SYDNEY
// Originale Kamerabewegung
// ==========================================

function calculatePostcardZoom(map, destination) {
    const [lng, lat] = destination.coords;

    // Dieselbe geografische Breite wie in postcards.js
    const width = CONFIG.postcardWidth;

    // Aktuelles Seitenverhältnis der Postkarte
    const aspectRatio =
        window.innerWidth / window.innerHeight;

    const latitudeCorrection =
        Math.cos(lat * Math.PI / 180);

    const height =
        (width / aspectRatio) * latitudeCorrection;

    const bounds = [
        [lng - width / 2, lat - height / 2],
        [lng + width / 2, lat + height / 2]
    ];

    // Mapbox berechnet selbst den Zoom, bei dem
    // die gesamte Postkarte in den Kartenbereich passt.
    const camera = map.cameraForBounds(bounds, {
        padding: 0,
        bearing: 0,
        pitch: 0
    });

    if (!camera || !Number.isFinite(camera.zoom)) {
        return CONFIG.finalZoom;
    }

    // Kleine Sicherheitsreserve gegen Rundungsfehler
    return camera.zoom - 0.02;
}

function initialCamera(progress,finalZoom) {
    const destination = DESTINATIONS[0];

    if (progress <= CONFIG.initialArrivalProgress) {
        const t = phase(
            progress,
            0,
            CONFIG.initialArrivalProgress
        );

        const center = interpolateCenter(
            CONFIG.startCenter,
            destination.coords,
            t
        );

        let zoom;

        if (t < 0.35) {
            zoom = lerp(
                CONFIG.startZoom,
                CONFIG.initialTravelZoom,
                smoothstep(t / 0.35)
            );
        } else {
            zoom = lerp(
                CONFIG.initialTravelZoom,
                CONFIG.initialArrivalZoom,
                smoothstep((t - 0.35) / 0.65)
            );
        }

        return { center, zoom };
    }

    if (progress <= CONFIG.initialZoomStart) {
        return {
            center: destination.coords,
            zoom: CONFIG.initialArrivalZoom
        };
    }

    return {
        center: destination.coords,
        zoom: lerp(
            CONFIG.initialArrivalZoom,
            finalZoom,
            phase(progress, CONFIG.initialZoomStart, 1)
        )
    };
}

// ==========================================
// FAHRT ZWISCHEN ZWEI REISEZIELEN
// ==========================================

function travelCamera(index, progress,finalZoom) {
    const from = DESTINATIONS[index - 1];
    const to = DESTINATIONS[index];

    // Phase 1: Vom bisherigen Ort herauszoomen
    if (progress <= 0.20) {
        return {
            center: from.coords,
            zoom: lerp(
                finalZoom,
                CONFIG.travelZoom,
                phase(progress, 0, 0.20)
            )
        };
    }

    // Phase 2: Zum nächsten Ort fahren
    if (progress <= 0.55) {
        const t = phase(progress, 0.20, 0.55);

        return {
            center: interpolateCenter(
                from.coords,
                to.coords,
                t
            ),
            zoom: CONFIG.travelZoom
        };
    }

    // Phase 3: Ankunft
    if (progress <= 0.65) {
        return {
            center: to.coords,
            zoom: CONFIG.travelZoom
        };
    }

    // Phase 4: Auf die Postkarte zoomen
    return {
        center: to.coords,
        zoom: lerp(
            CONFIG.travelZoom,
            finalZoom,
            phase(progress, 0.65, 1)
        )
    };
}

// ==========================================
// SCROLLANIMATION INITIALISIEREN
// ==========================================

export function initJourneyScrollAnimation(map, vehicles) {
    const tracks = [
        ...document.querySelectorAll('.journey-track')
    ];

    const covers = tracks.map(track =>
        track.querySelector('.chapter-cover')
    );

    const navbar = document.querySelector('.navbar');

    if (tracks.length !== DESTINATIONS.length) {
        throw new Error(
            `Erwartet: ${DESTINATIONS.length} Scrollstrecken, ` +
            `gefunden: ${tracks.length}`
        );
    }

    if (covers.some(cover => !cover)) {
        throw new Error(
            'Mindestens ein HTML-Cover fehlt.'
        );
    }

    // Originale Cover-Überblendung
    function setCover(index, progress) {
        covers.forEach((cover, i) => {
            if (i !== index) {
                cover.style.opacity = '0';
                return;
            }

            const opacity = phase(
                progress,
                CONFIG.coverStartProgress,
                1
            );

            cover.style.opacity = String(opacity);
            cover.style.pointerEvents = opacity > 0.99
                ? 'auto'
                : 'none';
        });
    }

    function getProgress(track, navbarHeight) {
        const rect = track.getBoundingClientRect();

        const visibleHeight =
            window.innerHeight - navbarHeight;

        const scrollDistance = Math.max(
            1,
            rect.height - visibleHeight
        );

        return clamp(
            (navbarHeight - rect.top) / scrollDistance
        );
    }

    // ==========================================
    // KAMERA UND COVER AKTUALISIEREN
    // ==========================================

    function update() {
        const navbarHeight =
            navbar?.getBoundingClientRect().height ?? 0;

        document.documentElement.style.setProperty(
            '--journey-navbar-height',
            `${navbarHeight}px`
        );

        let activeIndex = -1;
        let activeProgress = 0;

        for (let i = 0; i < tracks.length; i++) {
            const rect = tracks[i].getBoundingClientRect();

            if (
                rect.top <= navbarHeight &&
                rect.bottom > navbarHeight
            ) {
                activeIndex = i;

                activeProgress = getProgress(
                    tracks[i],
                    navbarHeight
                );

                break;
            }
        }

        // Während des Lesens kein Cover überblenden
        if (activeIndex === -1) {
            vehicles.update(-1, 0);
            covers.forEach(cover => {
                cover.style.opacity = '0';
            });

            return;
        }


        const destination = DESTINATIONS[activeIndex];

        const finalZoom = calculatePostcardZoom(
            map,
            destination
        );

        const camera = activeIndex === 0
            ? initialCamera(activeProgress, finalZoom)
            : travelCamera(
                activeIndex,
                activeProgress,
                finalZoom
            );

        const vehiclePosition =vehicles.update(activeIndex, activeProgress);
        // Kamera folgt während der eigentlichen Fahrt
        // dem Flugzeug beziehungsweise Auto.
        const isFlying =
            activeIndex === 0 &&
            activeProgress < CONFIG.initialArrivalProgress;

        const isDriving =
            activeIndex > 0 &&
            activeProgress >= 0.20 &&
            activeProgress < 0.55;

        if (vehiclePosition && (isFlying || isDriving)) {
            camera.center = vehiclePosition;
        }
        map.jumpTo({
            center: camera.center,
            zoom: camera.zoom,
            pitch: 0,
            bearing: 0
        });

        setCover(activeIndex, activeProgress);
    }

    // ==========================================
    // SCROLL-EVENTS
    // ==========================================

    let scheduled = false;

    function onScroll() {
        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {
            update();
            scheduled = false;
        });
    }

    window.addEventListener('scroll', onScroll, {
        passive: true
    });

    window.addEventListener('resize', () => {
        map.resize();
        onScroll();
    });

    update();

    console.log(
        `${tracks.length} Reiseanimationen aktiviert.`
    );
}
