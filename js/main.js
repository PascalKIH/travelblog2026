
import { initMap } from './map.js';
import {
    initVehicleAnimation
} from './vehicleAnimation.js';
import {
    JOURNEY_CONFIG,
    DESTINATIONS
} from './journeyConfic.js';

import {
    captureAllCovers,
    releaseAllCovers
} from './coverCapture.js';

import {
    addAllPostcards
} from './postcards.js';

import {
    initJourneyScrollAnimation
} from './scrollanimation.js';
import {initScrollGuard} from './scrollGuard.js';

// ==========================================
// 1. ALLE KAPITEL LADEN
// ==========================================

async function loadChapters() {
    const response = await fetch('australia.html');

    const gridToggle = document.getElementById('gridToggle');
    gridToggle.addEventListener('change', () => {
    document.body.classList.toggle('debug-grid', gridToggle.checked);
    localStorage.setItem('showGrid', gridToggle.checked);
    });
    if (!response.ok) {
        throw new Error(
            `australia.html konnte nicht geladen werden: ${response.status}`
        );
    }

    const html = await response.text();

    const sourceDocument = new DOMParser()
        .parseFromString(html, 'text/html');

    const container = document.getElementById(
        'journey-content'
    );

    if (!container) {
        throw new Error('journey-content nicht gefunden.');
    }

    for (let index = 0; index < DESTINATIONS.length; index++) {
        const destination = DESTINATIONS[index];

        const sourceSection = sourceDocument.getElementById(
            destination.id
        );

        if (!sourceSection) {
            throw new Error(
                `Kapitel fehlt: ${destination.id}`
            );
        }

        const section = document.importNode(
            sourceSection,
            true
        );

        const cover = section.querySelector(
            '.chapter-cover'
        );

        if (!cover) {
            throw new Error(
                `Cover fehlt: ${destination.id}`
            );
        }

        // Scrollstrecke vorbereiten
        const track = document.createElement('div');

        track.className = 'journey-track';
        track.id = `journey-track-${destination.id}`;
        track.dataset.index = String(index);

        track.style.height =
            `${JOURNEY_CONFIG.scrollHeight}svh`;

        // Sticky-Bereich zunächst OHNE Cover
        const stage = document.createElement('div');
        stage.className = 'journey-stage';

        track.appendChild(stage);

        // Wichtig:
        // Das Cover bleibt zunächst im HTML-Kapitel!
        // Nur so wird es vollständig sichtbar aufgenommen.

        container.appendChild(track);
        container.appendChild(section);
    }

    console.log('Alle acht Reiseziele geladen.');
}


// ==========================================
// 2. COVER NACH DEM SCREENSHOT VERSCHIEBEN
// ==========================================

function moveCoversIntoStages() {
    for (const destination of DESTINATIONS) {
        const cover = document.getElementById(
            `${destination.id}-cover`
        );

        const stage = document.querySelector(
            `#journey-track-${destination.id} .journey-stage`
        );

        if (!cover || !stage) {
            throw new Error(
                `Cover oder Sticky-Bereich fehlt: ${destination.id}`
            );
        }

        // Exakt das Prinzip deiner Sydney-Version:
        // Das ECHTE Cover wird verschoben.
        // Kein Klonen, kein separates Overlay.
        stage.appendChild(cover);
    }

    console.log('Alle Original-Cover in Sticky-Bereiche verschoben.');
}


// ==========================================
// 3. AUF MAPBOX WARTEN
// ==========================================

function waitForMap(map) {
    return new Promise((resolve, reject) => {
        if (map.loaded()) {
            resolve();
            return;
        }

        map.once('load', resolve);
        map.once('error', reject);
    });
}


// ==========================================
// 4. REISE INITIALISIEREN
// ==========================================

async function initialize() {
    await loadChapters();

    const map = initMap('map');

    // Manuelle Kartensteuerung deaktivieren
    map.scrollZoom.disable();
    map.boxZoom.disable();
    map.doubleClickZoom.disable();
    map.dragPan.disable();
    map.dragRotate.disable();
    map.keyboard.disable();
    map.touchZoomRotate.disable();

    map.on('style.load', () => {
        map.setFog({});
    });

    // WICHTIG:
    // Screenshots werden erstellt, während
    // die Cover noch normal im HTML stehen.
    const [coverUrls] = await Promise.all([
        captureAllCovers(DESTINATIONS),
        waitForMap(map)
    ]);

    console.log('Alle Cover-Screenshots erstellt.');

    // Screenshots auf der Karte platzieren
    addAllPostcards(
        map,
        DESTINATIONS,
        coverUrls
    );

        // Erst jetzt die echten HTML-Cover verschieben
        moveCoversIntoStages();

        // Flugzeug, Auto und Routen vorbereiten
        const vehicles = await initVehicleAnimation(map);

        // Gemeinsame Scrollsteuerung starten
        initJourneyScrollAnimation(map, vehicles);
        //initScrollGuard();
    // Kartenhöhe bei Fensteränderungen aktualisieren
    window.addEventListener('resize', () => {
        map.resize();
    });

    // Speicher beim Verlassen freigeben
    window.addEventListener(
        'pagehide',
        releaseAllCovers,
        { once: true }
    );

    console.log(
        'Australienreise mit originalem Cover-Übergang initialisiert.'
    );
}

document.addEventListener('DOMContentLoaded', () => {
    initialize().catch(error => {
        console.error(
            'Fehler beim Aufbau der Australienreise:',
            error
        );

        releaseAllCovers();
    });
});
