
export function addSydneyPostcard(map) {
    const center = [151.2093, -33.8688];

    // Breite und Höhe in geografischen Grad.
    // Nur für unseren ersten Test.
    const width = 0.08;
    const height = 0.045;

    const west = center[0] - width / 2;
    const east = center[0] + width / 2;
    const north = center[1] + height / 2;
    const south = center[1] - height / 2;

    map.addSource('sydney-postcard', {
        type: 'image',
        url: 'images/australia/sydney/cover.jpg',
        coordinates: [
            [west, north],  // oben links
            [east, north],  // oben rechts
            [east, south],  // unten rechts
            [west, south]   // unten links
        ]
    });

    map.addLayer({
        id: 'sydney-postcard-layer',
        type: 'raster',
        source: 'sydney-postcard',
        paint: {
            'raster-opacity': 1,
            'raster-fade-duration': 0
        }
    });
}
