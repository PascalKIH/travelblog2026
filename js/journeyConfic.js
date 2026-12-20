
export const JOURNEY_CONFIG = {
    // Länge der Scrollanimation pro Etappe
    scrollHeight: 600,

    // Zoom beim Verlassen eines Ortes
    departureZoom: 8,

    // Zoom während der Fahrt
    travelZoom: 8,

    // Zoom bei Ankunft am nächsten Ort
    arrivalZoom: 9,

    // Zoom auf die Postkarte
    finalZoom: 13.5,

    // Anteil der einzelnen Bewegungsphasen
    zoomOutEnd: 0.25,
    travelEnd: 0.75,
    zoomInEnd: 1,

    // Beginn der Überblendung zum HTML-Cover
    coverStartProgress: 0.95
};

export const DESTINATIONS = [
    {
        id: 'sydney',
        name: 'Sydney',
        coords: [151.2093, -33.8688]
    },
    {
        id: 'port-macquarie',
        name: 'Port Macquarie',
        coords: [152.9089, -31.4333]
    },
    {
        id: 'noosa',
        name: 'Noosa',
        coords: [153.0917, -26.3960]
    },
    {
        id: 'rainbow-beach',
        name: 'Rainbow Beach',
        coords: [153.0930, -25.9040]
    },
    {
        id: 'hervey-bay',
        name: 'Hervey Bay',
        coords: [152.8535, -25.2882]
    },
    {
        id: 'airlie-beach',
        name: 'Airlie Beach',
        coords: [148.7185, -20.2675]
    },
    {
        id: 'townsville',
        name: 'Townsville',
        coords: [146.8179, -19.2589]
    },
    {
        id: 'cairns',
        name: 'Cairns',
        coords: [145.7781, -16.9186]
    }
];
