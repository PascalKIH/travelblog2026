
export function addSydneyPostcard(map, imageUrl) {
    const center = [151.2093, -33.8688];

    // Fenstergröße beim Erstellen der Postkarte erfassen
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Geografische Breite zunächst beibehalten
    const width = 0.08;

    // Gewünschtes Bildseitenverhältnis
    const aspectRatio = viewportWidth / viewportHeight;

    // Mercator-Korrektur für den Breitengrad von Sydney
    const latitudeRadians = center[1] * Math.PI / 180;
    const latitudeCorrection = Math.cos(latitudeRadians);

    // Höhe passend zum Seitenverhältnis berechnen
    const height = (width / aspectRatio) * latitudeCorrection;

    const west = center[0] - width / 2;
    const east = center[0] + width / 2;
    const north = center[1] + height / 2;
    const south = center[1] - height / 2;

    map.addSource('sydney-postcard', {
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
        id: 'sydney-postcard-layer',
        type: 'raster',
        source: 'sydney-postcard',
        paint: {
            'raster-opacity': 1,
            'raster-fade-duration': 0
        }
    });

    console.log('Sydney-Postkarte erstellt:', {
        viewportWidth,
        viewportHeight,
        aspectRatio,
        geographicWidth: width,
        geographicHeight: height
    });
}
