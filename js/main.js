import{ initMap,createRoadAnimation,createFlightAnimation } from './map.js';
import { addSydneyPostcard } from './postcards.js';
document.addEventListener('DOMContentLoaded', () => {
    const map = initMap('map');
        map.addControl(new mapboxgl.NavigationControl());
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
    map.on('load',async () => {
        addSydneyPostcard(map);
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
