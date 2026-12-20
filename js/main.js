import{ initMap,createRoadAnimation,createFlightAnimation } from './map.js';
import { addSydneyPostcard } from './postcards.js';
import { captureSydneyCover, releaseSydneyCover } from './coverCapture.js';
import { initSydneyScrollAnimation } from './scrollAnimation.js';
document.addEventListener('DOMContentLoaded', () => {
captureSydneyCover()
    .then((url) => {
        console.log('Temporärer Sydney-Screenshot bereit.');

        // Nur zum Testen:
        const preview = document.createElement('img');

        preview.src = url;
        preview.alt = 'Automatisch erzeugtes Sydney-Cover';
        preview.style.width = '100%';
        preview.style.display = 'block';

        document.body.appendChild(preview);
    })
    .catch((error) => {
        console.error('Fehler beim Erstellen des Covers:', error);
    });

    const map = initMap('map');
    // Manuelle Kartensteuerung deaktivieren
    map.scrollZoom.disable();       // Mausrad und Trackpad
    map.boxZoom.disable();          // Zoom durch Auswahlrahmen
    map.doubleClickZoom.disable();  // Doppelklick
    map.dragPan.disable();          // Karte verschieben
    map.dragRotate.disable();       // Karte drehen
    map.keyboard.disable();         // Tastatursteuerung
    map.touchZoomRotate.disable();  // Touch-Zoom und Rotation
        window.addEventListener('resize', () => {
            map.resize();
        });

        const navCollapse = document.getElementById('mainNav');

        navCollapse?.addEventListener('shown.bs.collapse', () => {
            map.resize();
        });

        navCollapse?.addEventListener('hidden.bs.collapse', () => {
            map.resize();
        });


        map.on('style.load', () => {
            map.setFog({}); // Set the default atmosphere style
        });


        // Screenshot und Karte können unabhängig voneinander laden.
        // Erst wenn beide bereit sind, wird die Postkarte eingefügt.
        const mapReady = new Promise((resolve, reject) => {
            if (map.loaded()) {
                resolve();
            } else {
                map.once('load', resolve);
                map.once('error', reject);
            }
        });


        Promise.all([
            mapReady,
            captureSydneyCover()
        ])
            .then(([, imageUrl]) => {

                // 1. Screenshot als Mapbox-Postkarte verwenden
                addSydneyPostcard(map, imageUrl);

                // 2. Echtes HTML-Cover über die Karte verschieben
                const cover = document.getElementById('sydney-cover');
                const mapContent = document.querySelector(
                    '#sydney-scroll-track .map-content'
                );

                if (!cover || !mapContent) {
                    throw new Error(
                        'Sydney-Cover oder Kartenbereich nicht gefunden.'
                    );
                }

                mapContent.appendChild(cover);

                // 3. Scrollanimation aktivieren
                initSydneyScrollAnimation(map);

                console.log('Sydney-Übergang vorbereitet.');
            })
            .catch((error) => {
                console.error(
                    'Sydney-Übergang konnte nicht initialisiert werden:',
                    error
                );
            });



    map.on('load',async () => {
        //Drei sekunden warten, bevor die Animationen starten
        //await createFlightAnimation(map, [8.6821, 50.1109], [151.2093, -33.8688]);
        //await createRoadAnimation(map);
    });
    const gridToggle = document.getElementById('gridToggle');
    gridToggle.addEventListener('change', () => {
    document.body.classList.toggle('debug-grid', gridToggle.checked);
    localStorage.setItem('showGrid', gridToggle.checked);
    });
});
document.addEventListener("DOMContentLoaded", () => {
    // Filter-Buttons über der Karte umschalten
    const filterButtons = document.querySelectorAll("#weltkarte .btn-group .btn");
    
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            // Aktiven Zustand bei allen Buttons entfernen
            filterButtons.forEach(btn => {
                btn.classList.remove("active", "btn-dark");
                btn.classList.add("btn-outline-dark");
            });
            
            // Geklickten Button hervorheben
            button.classList.add("active", "btn-dark");
            button.classList.remove("btn-outline-dark");
            
            console.log("Gewählter Kontinent:", button.textContent);
        });
    });
});
window.addEventListener('pagehide', releaseSydneyCover);