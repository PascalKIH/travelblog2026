
import { initMap } from './map.js';
import { initVehicleAnimation } from './vehicleAnimation.js';
import { JOURNEY_CONFIG, DESTINATIONS } from './journeyConfig.js';
import { captureAllCovers, releaseAllCovers } from './coverCapture.js';
import { addAllPostcards } from './postcards.js';
import { initJourneyScrollAnimation } from './scrollanimation.js';
import { initScrollGuard } from './scrollGuard.js';
import { toggleTooltip } from './toggleTooltip.js';
function initDebugGrid() {
    const toggle = document.getElementById('gridToggle');
    if (!toggle) return;

    const enabled = localStorage.getItem('showGrid') === 'true';
    toggle.checked = enabled;
    document.body.classList.toggle('debug-grid', enabled);

    toggle.addEventListener('change', () => {
        document.body.classList.toggle('debug-grid', toggle.checked);
        localStorage.setItem('showGrid', String(toggle.checked));
    });
}

async function loadChapters() {
    const response = await fetch('australia.html');

    if (!response.ok) {
        throw new Error(
            `australia.html konnte nicht geladen werden: ${response.status}`
        );
    }

    const html = await response.text();
    const documentSource = new DOMParser()
        .parseFromString(html, 'text/html');

    const container = document.getElementById('journey-content');

    if (!container) {
        throw new Error('#journey-content fehlt.');
    }

    const fragment = document.createDocumentFragment();

    for (const [index, destination] of DESTINATIONS.entries()) {
        const originalSection = documentSource.getElementById(
            destination.id
        );

        if (!originalSection) {
            throw new Error(`Kapitel fehlt: ${destination.id}`);
        }

        const section = document.importNode(originalSection, true);

        if (!section.querySelector('.chapter-cover')) {
            throw new Error(`Cover fehlt: ${destination.id}`);
        }

        const track = document.createElement('div');
        track.className = 'journey-track';
        track.id = `journey-track-${destination.id}`;
        track.dataset.index = String(index);
        track.style.height = `${JOURNEY_CONFIG.scrollHeight}svh`;

        const stage = document.createElement('div');
        stage.className = 'journey-stage';

        track.appendChild(stage);

        // Cover zunächst im Kapitel belassen,
        // damit der Screenshot stimmt.
        fragment.append(track, section);
    }

    container.appendChild(fragment);
}

function moveCoversIntoStages() {
    for (const destination of DESTINATIONS) {
        const cover = document.getElementById(
            `${destination.id}-cover`
        );

        const stage = document.querySelector(
            `#journey-track-${destination.id} .journey-stage`
        );

        if (!cover || !stage) {
            throw new Error(`Cover/Stage fehlt: ${destination.id}`);
        }

        stage.appendChild(cover);
    }
}

function waitForMap(map) {
    if (map.loaded()) return Promise.resolve();

    return new Promise((resolve, reject) => {
        function onLoad() {
            map.off('error', onError);
            resolve();
        }

        function onError(event) {
            map.off('load', onLoad);
            reject(event.error ?? event);
        }

        map.once('load', onLoad);
        map.once('error', onError);
    });
}

async function initialize() {
    initDebugGrid();
    await loadChapters();
    toggleTooltip();

    const map = initMap('map');

    // Karte nur durch die Reise-Scrollanimation bewegen.
    map.scrollZoom.disable();
    map.boxZoom.disable();
    map.doubleClickZoom.disable();
    map.dragPan.disable();
    map.dragRotate.disable();
    map.keyboard.disable();
    map.touchZoomRotate.disable();

    map.on('style.load', () => map.setFog({}));

    // Cover fotografieren, solange sie noch im Kapitel stehen.
    const [coverUrls] = await Promise.all([
        captureAllCovers(DESTINATIONS),
        waitForMap(map)
    ]);

    addAllPostcards(map, DESTINATIONS, coverUrls);
    moveCoversIntoStages();

    const vehicles = await initVehicleAnimation(map);

    initJourneyScrollAnimation(map, vehicles);
    initScrollGuard();

    // Resize wird bereits von scrollanimation.js behandelt.
    window.addEventListener(
        'pagehide',
        releaseAllCovers,
        { once: true }
    );

    console.info('Australienreise initialisiert.');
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
