
export const JOURNEY_CONFIG = {
    // Scrollstrecke je Kartenübergang in svh
    // 600 = sechs Bildschirmhöhen
    // Größer = langsamer pro Mausradbewegung
    scrollHeight: 600,

    // Ausgangspunkt der gesamten Reise
    startCenter: [8.6821, 50.1109],
    startZoom: 4,

    // Flug Deutschland -> Sydney
    initialTravelZoom: 1.5,

    // Überblick über Sydney vor dem Heranzoomen
    initialArrivalZoom: 3.5,

    // Zeitpunkt, an dem Sydney erreicht wird
    initialArrivalProgress: 0.55,

    // Beginn des Zooms auf Sydney
    initialZoomStart: 0.65,

    // Bewegung zwischen australischen Orten
    departureZoom: 8,
    travelZoom: 7,
    arrivalZoom: 9,

    // Zoom auf die Postkarte
    finalZoom: 13.5,

    // Phasen der Übergänge
    zoomOutEnd: 0.25,
    travelEnd: 0.75,

    // HTML-Überblendung
    coverStartProgress: 0.99,
    departureCoverEnd: 0.08,

    // Geografische Breite jeder Postkarte in Grad
    postcardWidth: 0.08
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
