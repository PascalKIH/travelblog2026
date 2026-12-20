export function initMap(containerId) {
    mapboxgl.accessToken = 'pk.eyJ1IjoicGFza2wyOCIsImEiOiJjbXdsdHhlcDExMG9tMnhzODdjNWViaXJ5In0.4mTXYPVAtPGsEv-E-BJZ2A';

  const map = new mapboxgl.Map({
    container: 'map',
    projection: 'globe',
    style:{
    "version": 8,
    "name": "Vintage World Map - Brown & Beige",
    "metadata": {
      "mapbox:autocomposite": false
    },
    "sources": {
      "composite": {
        "url": "mapbox://mapbox.mapbox-streets-v8",
        "type": "vector"
      }
    },
    "sprite": "mapbox://sprites/mapbox/streets-v12",
    "glyphs": "mapbox://fonts/mapbox/{fontstack}/{range}.pbf",
    "layers": [
      {
        "id": "background",
        "type": "background",
        "paint": {
          "background-color": "#d9c8b3"
        }
      },
      {
        "id": "water",
        "type": "fill",
        "source": "composite",
        "source-layer": "water",
        "paint": {
          "fill-color": "#8b7355",
          "fill-opacity": 0.9
        }
      },
      {
        "id": "road",
        "type": "line",
        "source": "composite",
        "source-layer": "road",
        "filter": [
          "!=",
          [
            "get",
            "class"
          ],
          "structure"
        ],
        "paint": {
          "line-color": "#e8dcc8",
          "line-width": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            4,
            0.5,
            15,
            3
          ]
        }
      },
      {
        "id": "admin-0-boundary",
        "type": "line",
        "source": "composite",
        "source-layer": "admin",
        "filter": [
          "==",
          [
            "get",
            "admin_level"
          ],
          0
        ],
        "paint": {
          "line-color": "#a68975",
          "line-width": 1.5,
          "line-dasharray": [
            4,
            2
          ]
        }
      },
      {
        "id": "admin-1-boundary",
        "type": "line",
        "source": "composite",
        "source-layer": "admin",
        "filter": [
          "==",
          [
            "get",
            "admin_level"
          ],
          1
        ],
        "paint": {
          "line-color": "#bfa88c",
          "line-width": 0.75,
          "line-dasharray": [
            2,
            2
          ],
          "line-opacity": 0.7
        }
      },
      {
        "id": "place-label",
        "type": "symbol",
        "source": "composite",
        "source-layer": "place_label",
        "layout": {
          "text-field": [
            "get",
            "name"
          ],
          "text-font": [
            "Playfair Display Bold"

          ],
          "text-size": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            2,
            10,
            15,
            24
          ],
          "text-transform": "uppercase",
          "text-letter-spacing": 0.08,
          "text-radial-offset": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            2,
            0.5,
            8,
            0
          ]
        },
        "paint": {
          "text-color": "#5c4033",
          "text-halo-color": "#f5f1ed",
          "text-halo-width": 1.5,
          "text-opacity": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            1,
            0.6,
            3,
            1
          ]
        }
      },
      {
        "id": "settlement-label",
        "type": "symbol",
        "source": "composite",
        "source-layer": "place_label",
        "filter": [
          "match",
          [
            "get",
            "class"
          ],
          "settlement",
          true,
          false
        ],
        "layout": {
          "text-field": [
            "get",
            "name"
          ],
          "text-font": [
            "Playfair Display Regular"
          ],
          "text-size": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            5,
            8,
            15,
            14
          ],
          "text-offset": [
            0,
            1.2
          ]
        },
        "paint": {
          "text-color": "#6b4423",
          "text-halo-color": "#f5f1ed",
          "text-halo-width": 1,
          "text-opacity": [
            "interpolate",
            [
              "linear"
            ],
            [
              "zoom"
            ],
            4,
            0.4,
            8,
            1
          ]
        }
      }
    ]},
    center: [8.6821, 50.1109],
    zoom: 4,
    pitch: 0,
    bearing: 0
  });
  return map;
}
export async function createRoadAnimation(map) {
  const bereisteStaedte = [
      {
          name: "Sydney",
          coords: [151.2093, -33.8688],
          link: "australia.html#sydney"
      },
      {
          name: "Port Macquarie",
          coords: [152.9000, -31.4333],
          link: "australia.html#port-macquarie"
      },
      {
          name: "Noosa",
          coords: [153.0900, -26.3944],
          link: "australia.html#noosa"
      },
      {
          name: "Rainbow Beach",
          coords: [153.0910, -25.9040],
          link: "australia.html#rainbow-beach"
      },
      {
          name: "Hervey Bay",
          coords: [152.8728, -25.2853],
          link: "australia.html#hervey-bay"
      },
      {
          name: "Airlie Beach",
          coords: [148.7147, -20.2675],
          link: "australia.html#airlie-beach"
      },
      {
          name: "Townsville",
          coords: [146.8183, -19.2564],
          link: "australia.html#townsville"
      },
      {
          name: "Cairns",
          coords: [145.7781, -16.9186],
          link: "australia.html#cairns"
      }
    ];
      const stadtMarkerListe = bereisteStaedte.map(stadt => {
        const wrapperE1 = document.createElement('div');
        const linkEl = document.createElement('a');
        linkEl.href = stadt.link;
        linkEl.className = 'city-badge';
        linkEl.textContent = stadt.name;
        wrapperE1.appendChild(linkEl);

        new mapboxgl.Marker({
            element: wrapperE1,
            anchor: 'left', // Label steht rechts neben dem Koordinatenpunkt
            offset: [8, 0]
        })
        .setLngLat(stadt.coords)
        .addTo(map);

        return {
            coords: stadt.coords,
            element: linkEl,
            shown: false
        };
    });
    const waypoints = bereisteStaedte.map(stadt => stadt.coords);

    // Koordinaten für die URL formatieren: "lng,lat;lng,lat;..."
    const koordinatenString = waypoints.map(p => p.join(',')).join(';');
    // Anfrage an die Mapbox Directions API (Profil: driving, Format: geojson)
    const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${koordinatenString}?geometries=geojson&overview=full&access_token=${mapboxgl.accessToken}`;
    const antwort = await fetch(url);
    const daten = await antwort.json();
    const strassenGeometrie = daten.routes[0].geometry;
  
      map.addSource('strassen-route', {
          type: 'geojson',
          data: {
              type: 'Feature',
              geometry: strassenGeometrie
          }
      });

      map.addLayer({
          id: 'strassen-linie',
          type: 'line',
          source: 'strassen-route',
          layout: {
              'line-join': 'round',
              'line-cap': 'round'
          },
          paint: {
              'line-color': '#5c3838', // Dunkelbraun für deinen Vintage-Look
              'line-width': 3.5,
              'line-dasharray': [2, 2]
          }
      });

      // 3. Gesamtlänge der Straße mit Turf.js berechnen (in Kilometern)
      const streckenLaenge = turf.length(strassenGeometrie, { units: 'kilometers' });

      // 4. Eigenes Auto-Icon erstellen
      const carEl = document.createElement('div');
      carEl.className = 'car-marker';
      carEl.innerHTML = `
          <svg viewBox="0 0 24 24" width="32" height="32" fill="#8b261d" stroke="#f5ebd6" stroke-width="1.5" stroke-linejoin="round">
              <!-- Karosserie -->
              <path d="M2 15v-2.5c0-.8.6-1.5 1.4-1.6l2.6-.4 2.5-3.8c.5-.7 1.3-1.2 2.2-1.2h4.6c.9 0 1.7.5 2.2 1.2l2 3.3 1.5.5c.6.2 1 .8 1 1.4V15c0 .6-.4 1-1 1h-1.5a2.5 2.5 0 0 1-5 0h-5a2.5 2.5 0 0 1-5 0H3c-.6 0-1-.4-1-1z"/>
              <!-- Seitenfenster -->
              <path d="M8.5 10.5l1.8-2.8h4.4l1.5 2.8z" fill="#f5ebd6" stroke="none"/>
              <!-- Räder -->
              <circle cx="7" cy="16" r="2.2" fill="#8b261d"/>
              <circle cx="17" cy="16" r="2.2" fill="#8b261d"/>
          </svg>
      `;

      const carMarker = new mapboxgl.Marker({
          element: carEl,
          rotationAlignment: 'map' // Dreht das Auto passend zur Kartenausrichtung
      })
      .setLngLat(waypoints[0])
      .addTo(map);

      // 5. Animation entlang der exakten Straßen-Kilometer
      let gefahreneKm = 0;
      const geschwindigkeit = 10; // Kilometer pro Frame (anpassen für schneller/langsamer)

      function fahreStrasseEntlang() {
          if (gefahreneKm <= streckenLaenge) {
              // Aktuellen Punkt auf der Straße berechnen
              const aktuellerPunkt = turf.along(strassenGeometrie, gefahreneKm, { units: 'kilometers' });
              
              // Einen Punkt minimal weiter vorne berechnen, um die Kurvenrichtung zu bestimmen
              const naechsterPunkt = turf.along(strassenGeometrie, Math.min(gefahreneKm + 0.5, streckenLaenge), { units: 'kilometers' });
              const aktCoords = aktuellerPunkt.geometry.coordinates;
              const naechstCoords = naechsterPunkt.geometry.coordinates;
              // Blickrichtung (Bearing) mit Turf berechnen
              const richtung = turf.bearing(aktuellerPunkt, naechsterPunkt);
              stadtMarkerListe.forEach(stadt => {
                const abstand = turf.distance(aktuellerPunkt, turf.point(stadt.coords), { units: 'kilometers' });
                if (abstand < 60 ){
                  stadt.element.classList.add("is-active");
                  stadt.element.classList.add("is-revealed");
                  stadt.shown = true;

                }
              });
              map.setCenter(aktCoords); // Optional: Karte zentrieren, um das Auto im Blick zu behalten
              // Auto versetzen und in die Kurve drehen
              carMarker.setLngLat(aktCoords);
              carMarker.setRotation(0);

              gefahreneKm += geschwindigkeit;
              requestAnimationFrame(fahreStrasseEntlang);
          }
      }
      fahreStrasseEntlang();

}

export function createFlightAnimation(map, startCoords, zielCoords) {
  return new Promise(resolve => {  
  // 1. Geschwungenen Flugbogen (Great Circle) mit Turf.js berechnen
      const startPunkt = turf.point(startCoords);
      const zielPunkt = turf.point(zielCoords);
      const flugBogen = turf.greatCircle(startPunkt, zielPunkt, { npoints: 200 });
      const flugLaenge = turf.length(flugBogen, { units: 'kilometers' });

      // 2. Leere Quelle für die Fluglinie anlegen (wird während des Flugs gefüllt)
      map.addSource('flug-route', {
          type: 'geojson',
          data: {
              type: 'Feature',
              geometry: {
                  type: 'LineString',
                  coordinates: []
              }
          }
      });

      map.addLayer({
          id: 'flug-linie',
          type: 'line',
          source: 'flug-route',
          paint: {
              'line-color': '#8b261d',      // Vintage-Rotbraun passend zum Auto
              'line-width': 2.5,
              'line-dasharray': [2, 2]       // Feine gestrichelte Linie
          }
      });

      // 3. Eigenes Flugzeug-Icon erstellen (Draufsicht, Nase zeigt nach oben/Norden)
      const planeEl = document.createElement('div');
      planeEl.innerHTML = `
          <svg viewBox="0 0 24 24" width="34" height="34" fill="#8b261d" stroke="#f5ebd6" stroke-width="1">
              <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
          </svg>
      `;

      const planeMarker = new mapboxgl.Marker({
          element: planeEl,
          rotationAlignment: 'map' // Dreht das Flugzeug passend zum Kurs auf der Karte
      })
      .setLngLat(startCoords)
      .addTo(map);

      // 4. Animations-Schleife für den Flug
      let geflogeneKm = 0;
      const geschwindigkeit = 100; // Kilometer pro Frame (für Langstrecke entsprechend höher)
      const gezogeneSpur = [];

      function fliege() {
          if (geflogeneKm <= flugLaenge) {
              const aktuellerPunkt = turf.along(flugBogen, geflogeneKm, { units: 'kilometers' });
              const naechsterPunkt = turf.along(flugBogen, Math.min(geflogeneKm + 50, flugLaenge), { units: 'kilometers' });

              const aktCoords = aktuellerPunkt.geometry.coordinates;
              const kurs = turf.bearing(aktuellerPunkt, naechsterPunkt);

              // Flugzeug bewegen & in Flugrichtung drehen
              planeMarker.setLngLat(aktCoords);
              planeMarker.setRotation(kurs);
              map.setCenter(aktCoords); // Karte zentrieren, optional für dynamische Ansicht
              // Gestrichelte Linie hinter dem Flugzeug wachsen lassen
              gezogeneSpur.push(aktCoords);
              map.getSource('flug-route').setData({
                  type: 'Feature',
                  geometry: {
                      type: 'LineString',
                      coordinates: gezogeneSpur
                  }
              });

              geflogeneKm += geschwindigkeit;
              requestAnimationFrame(fliege);
          } else {
            // Fluglinie nach der Landung entfernen
            map.removeLayer('flug-linie');
            planeMarker.remove(); // Flugzeug nach der Landung entfernen
            resolve(); // Animation abgeschlossen
          }
      }

      fliege();
  });
}





 